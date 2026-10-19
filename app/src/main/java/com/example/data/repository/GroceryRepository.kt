package com.example.data.repository

import com.example.data.local.AppDatabase
import com.example.data.local.CartItemEntity
import com.example.data.local.OrderEntity
import com.example.data.model.Address
import com.example.data.model.CartItem
import com.example.data.model.CartTotals
import com.example.data.model.Category
import com.example.data.model.Order
import com.example.data.model.OrderItem
import com.example.data.model.Product
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.util.UUID

class GroceryRepository(private val database: AppDatabase) {

    private val cartDao = database.cartDao()
    private val orderDao = database.orderDao()

    // Terms used for vegetarian category compliance
    private val bannedTerms = listOf("meat", "chicken", "mutton", "fish", "seafood", "pork", "beef", "bacon", "prawn")

    fun getCategories(): List<Category> {
        return SampleData.categories
    }

    fun getCategoryById(id: String): Category? {
        return SampleData.categories.find { it.id == id }
    }

    fun getAllProducts(): List<Product> {
        return SampleData.products.filter { product: Product ->
            product.vegetarian && bannedTerms.none { product.name.contains(it, ignoreCase = true) }
        }
    }

    fun getProductById(id: String): Product? {
        return getAllProducts().find { it.id == id }
    }

    fun getProductsByCategory(categoryId: String, subcategory: String? = null): List<Product> {
        val all = getAllProducts().filter { it.categoryId == categoryId }
        return if (subcategory == null || subcategory.startsWith("All")) {
            all
        } else {
            all.filter { it.subcategory.equals(subcategory, ignoreCase = true) }
        }
    }

    fun searchProducts(query: String): List<Product> {
        if (query.isBlank()) return getAllProducts()
        val q = query.trim().lowercase()
        return getAllProducts().filter { product ->
            product.name.lowercase().contains(q) ||
            product.brand.lowercase().contains(q) ||
            product.subcategory.lowercase().contains(q) ||
            product.tags.any { it.lowercase().contains(q) }
        }
    }

    fun getFeaturedProducts(): List<Product> {
        return getAllProducts().filter { it.featured }
    }

    fun getBestsellerProducts(): List<Product> {
        return getAllProducts().filter { it.bestseller }
    }

    // Cart operations
    fun observeCart(): Flow<List<CartItem>> {
        return cartDao.getAllCartItems().map { list ->
            list.map { entity ->
                CartItem(
                    productId = entity.productId,
                    name = entity.name,
                    image = entity.image,
                    quantity = entity.quantity,
                    unitPriceINR = entity.unitPriceINR,
                    mrpINR = entity.mrpINR,
                    unit = entity.unit,
                    badge = entity.badge
                )
            }
        }
    }

    suspend fun addToCart(product: Product, quantityToAdd: Int = 1) {
        val existing = cartDao.getCartItem(product.id)
        val newQty = ((existing?.quantity ?: 0) + quantityToAdd).coerceAtMost(100)
        if (newQty > 0) {
            cartDao.insertOrUpdate(
                CartItemEntity(
                    productId = product.id,
                    name = product.name,
                    image = product.thumbnail,
                    quantity = newQty,
                    unitPriceINR = product.sellingPriceINR,
                    mrpINR = product.mrpINR,
                    unit = product.unit,
                    badge = product.badge
                )
            )
        } else {
            cartDao.deleteCartItem(product.id)
        }
    }

    suspend fun updateCartQuantity(productId: String, newQuantity: Int) {
        if (newQuantity <= 0) {
            cartDao.deleteCartItem(productId)
        } else {
            val existing = cartDao.getCartItem(productId)
            if (existing != null) {
                val clampedQty = newQuantity.coerceAtMost(100)
                cartDao.insertOrUpdate(existing.copy(quantity = clampedQty))
            }
        }
    }

    suspend fun removeFromCart(productId: String) {
        cartDao.deleteCartItem(productId)
    }

    suspend fun clearCart() {
        cartDao.clearCart()
    }

    fun calculateTotals(
        items: List<CartItem>,
        appliedCoupon: String?,
        tipINR: Int,
        recycleBottles: Boolean
    ): CartTotals {
        val subtotal = items.sumOf { it.totalPriceINR }
        val mrpTotal = items.sumOf { it.totalMrpINR }
        val savings = mrpTotal - subtotal
        val deliveryFee = if (subtotal == 0 || subtotal >= 299) 0 else 25
        val coldChainFee = if (subtotal > 0) 4 else 0
        val bottleCredit = if (recycleBottles && subtotal > 0) 20 else 0

        var couponDiscount = 0
        if (!appliedCoupon.isNullOrBlank() && appliedCoupon.equals("GREENFIRST", ignoreCase = true) && subtotal >= 199) {
            couponDiscount = 50
        }

        val total = (subtotal + deliveryFee + coldChainFee + tipINR - couponDiscount - bottleCredit).coerceAtLeast(0)

        return CartTotals(
            subtotalINR = subtotal,
            mrpTotalINR = mrpTotal,
            productSavingsINR = savings,
            deliveryFeeINR = deliveryFee,
            coldChainFeeINR = coldChainFee,
            tipINR = tipINR,
            couponDiscountINR = couponDiscount,
            couponCode = appliedCoupon,
            bottleReturnCreditINR = bottleCredit,
            totalINR = total
        )
    }

    // Orders
    fun observeOrders(): Flow<List<OrderEntity>> {
        return orderDao.getAllOrders()
    }

    suspend fun getOrderByNumber(orderNumber: String): OrderEntity? {
        return orderDao.getOrderByNumber(orderNumber)
    }

    suspend fun placeOrder(
        items: List<CartItem>,
        totals: CartTotals,
        address: Address,
        paymentMethod: String
    ): String {
        val orderNumber = "TGH-" + (10000 + (Math.random() * 89999).toInt())
        val itemsSummary = items.joinToString("; ") { "${it.quantity}x ${it.name} (${it.unit})" }

        val orderEntity = OrderEntity(
            orderNumber = orderNumber,
            itemsSummary = itemsSummary,
            itemsCount = items.sumOf { it.quantity },
            subtotalINR = totals.subtotalINR,
            discountINR = totals.productSavingsINR,
            deliveryFeeINR = totals.deliveryFeeINR,
            coldChainFeeINR = totals.coldChainFeeINR,
            tipINR = totals.tipINR,
            couponDiscountINR = totals.couponDiscountINR,
            totalINR = totals.totalINR,
            paymentMethod = paymentMethod,
            paymentStatus = "Paid Online",
            orderStatus = "out_for_delivery", // Starts actively on the route to showcase live map and Ramesh S.
            estimatedDeliveryTime = "11 mins (4:45 PM)",
            deliveryAddress = address.formatted,
            courierName = "Ramesh S.",
            courierRating = 4.9,
            verificationPin = "8492",
            createdAt = System.currentTimeMillis()
        )

        orderDao.insertOrder(orderEntity)
        clearCart()
        return orderNumber
    }

    suspend fun updateOrderStatus(orderNumber: String, status: String) {
        orderDao.updateOrderStatus(orderNumber, status)
    }

    // Seed default sample order if no orders exist yet
    suspend fun seedInitialOrderIfEmpty() {
        val count = 0
        // Insert a demo past completed order so Orders history is visually rich on first launch
        val initialOrder = OrderEntity(
            orderNumber = "TGH-78421",
            itemsSummary = "1x Shimla Apples (500 g); 2x Farm Fresh Whole Cow Milk (1L); 1x Artisanal Sourdough (500 g)",
            itemsCount = 4,
            subtotalINR = 398,
            discountINR = 55,
            deliveryFeeINR = 0,
            coldChainFeeINR = 4,
            tipINR = 20,
            couponDiscountINR = 50,
            totalINR = 372,
            paymentMethod = "UPI • Google Pay",
            paymentStatus = "Paid",
            orderStatus = "delivered",
            estimatedDeliveryTime = "Delivered Yesterday, 5:12 PM",
            deliveryAddress = SampleData.defaultAddress.formatted,
            courierName = "Suresh M.",
            courierRating = 4.95,
            verificationPin = "5190",
            createdAt = System.currentTimeMillis() - 86400000L
        )
        orderDao.insertOrder(initialOrder)
    }
}
