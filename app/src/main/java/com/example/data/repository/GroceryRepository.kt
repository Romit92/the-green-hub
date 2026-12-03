package com.example.data.repository

import androidx.room.withTransaction
import com.example.data.local.AppDatabase
import com.example.data.local.CachedCategoryEntity
import com.example.data.local.CachedProductEntity
import com.example.data.local.CartItemEntity
import com.example.data.local.OrderEntity
import com.example.data.model.Address
import com.example.data.model.CartItem
import com.example.data.model.CartTotals
import com.example.data.model.Category
import com.example.data.model.Product
import com.example.data.remote.ApiEnvelope
import com.example.data.remote.ApiService
import com.example.data.remote.CartItemRequest
import com.example.data.remote.CreateOrderRequest
import com.example.data.remote.DeliveryAddressRequest
import com.example.data.remote.LoginRequest
import com.example.data.remote.RegisterRequest
import com.example.data.remote.SessionStore
import com.example.data.remote.UpdateStatusRequest
import com.example.data.remote.UserDto
import com.example.data.remote.toCategory
import com.example.data.remote.toEntity
import com.example.data.remote.toProduct
import com.google.gson.Gson
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import retrofit2.HttpException

class GroceryRepository(
    private val database: AppDatabase,
    private val api: ApiService,
    private val session: SessionStore
) {

    private val cartDao = database.cartDao()
    private val orderDao = database.orderDao()
    private val catalogDao = database.catalogDao()
    private val gson = Gson()

    // Catalog comes from the backend; Room keeps the last good copy for offline use.
    @Volatile private var categoriesCache: List<Category> = emptyList()
    @Volatile private var productsCache: List<Product> = emptyList()

    // Terms used for vegetarian category compliance
    private val bannedTerms = listOf("meat", "chicken", "mutton", "fish", "seafood", "pork", "beef", "bacon", "prawn")

    suspend fun loadCachedCatalog() {
        val cachedCategories = catalogDao.getCategories().mapNotNull {
            try { gson.fromJson(it.json, Category::class.java) } catch (e: Exception) { null }
        }
        val cachedProducts = catalogDao.getProducts().mapNotNull {
            try { gson.fromJson(it.json, Product::class.java) } catch (e: Exception) { null }
        }
        if (cachedCategories.isNotEmpty()) categoriesCache = cachedCategories
        if (cachedProducts.isNotEmpty()) productsCache = cachedProducts
    }

    // Returns true when the backend answered and the cache was replaced.
    suspend fun refreshCatalog(): Boolean {
        return try {
            val categories = api.getCategories().data.orEmpty().mapNotNull { it.toCategory() }
            val products = api.getProducts().data?.products.orEmpty().mapNotNull { it.toProduct() }
            if (categories.isEmpty() && products.isEmpty()) return false
            database.withTransaction {
                catalogDao.clearCategories()
                catalogDao.clearProducts()
                catalogDao.insertCategories(categories.map { CachedCategoryEntity(it.id, gson.toJson(it)) })
                catalogDao.insertProducts(products.map { CachedProductEntity(it.id, gson.toJson(it)) })
            }
            categoriesCache = categories
            productsCache = products
            true
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            false
        }
    }

    fun getCategories(): List<Category> {
        return categoriesCache
    }

    fun getCategoryById(id: String): Category? {
        return categoriesCache.find { it.id == id }
    }

    fun getAllProducts(): List<Product> {
        return productsCache.filter { product: Product ->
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

    // Pulls the signed-in user's (or this guest's) orders from the backend into the local cache.
    suspend fun refreshOrders(): Boolean {
        return try {
            val orders = api.getOrders().data.orEmpty().mapNotNull { it.toEntity() }
            database.withTransaction {
                orderDao.clearOrders()
                orderDao.insertOrders(orders)
            }
            true
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            false
        }
    }

    // The backend recalculates totals and returns the real order; throws when it cannot be placed.
    suspend fun placeOrder(
        items: List<CartItem>,
        totals: CartTotals,
        address: Address,
        paymentMethod: String
    ): String {
        val request = CreateOrderRequest(
            deliveryAddress = DeliveryAddressRequest(
                name = address.name,
                phone = address.phone,
                formattedAddress = address.formatted,
                city = address.city,
                pincode = address.pincode
            ),
            paymentMethod = paymentMethod,
            cartItems = items.map {
                CartItemRequest(
                    productId = it.productId,
                    name = it.name,
                    thumbnail = it.image,
                    quantity = it.quantity,
                    unit = it.unit,
                    unitPriceINR = it.unitPriceINR,
                    mrpINR = it.mrpINR
                )
            },
            tipINR = totals.tipINR,
            couponCode = totals.couponCode,
            recycleBottles = totals.bottleReturnCreditINR > 0
        )

        val created = try {
            api.createOrder(request).data
        } catch (e: HttpException) {
            throw Exception(errorMessage(e))
        }
        val entity = created?.toEntity() ?: throw Exception("Order was not confirmed by the server")

        orderDao.insertOrder(entity)
        clearCart()
        return entity.orderNumber
    }

    suspend fun updateOrderStatus(orderNumber: String, status: String) {
        try {
            val updated = api.updateOrderStatus(orderNumber, UpdateStatusRequest(status)).data?.toEntity()
            if (updated != null) {
                orderDao.insertOrder(updated)
            } else {
                orderDao.updateOrderStatus(orderNumber, status)
            }
        } catch (e: HttpException) {
            throw Exception(errorMessage(e))
        }
    }

    // Auth
    suspend fun login(email: String, password: String): UserDto {
        return saveSession { api.login(LoginRequest(email.trim(), password)) }
    }

    suspend fun register(name: String, email: String, phone: String, password: String): UserDto {
        return saveSession { api.register(RegisterRequest(name.trim(), email.trim(), phone.trim(), password)) }
    }

    suspend fun logout() {
        session.clear()
        orderDao.clearOrders()
    }

    fun currentUser(): UserDto? = session.user

    private suspend fun saveSession(call: suspend () -> ApiEnvelope<com.example.data.remote.AuthData>): UserDto {
        val data = try {
            call().data
        } catch (e: HttpException) {
            throw Exception(errorMessage(e))
        }
        val user = data?.user
        val token = data?.token
        if (user == null || token == null) throw Exception("Unexpected response from server")
        session.save(token, user)
        return user
    }

    private fun errorMessage(e: HttpException): String {
        return try {
            val body = e.response()?.errorBody()?.string()
            gson.fromJson(body, ApiEnvelope::class.java)?.message ?: "Request failed (${e.code()})"
        } catch (ex: Exception) {
            "Request failed (${e.code()})"
        }
    }
}
