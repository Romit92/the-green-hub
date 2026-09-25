package com.example.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.local.AppDatabase
import com.example.data.local.OrderEntity
import com.example.data.model.Address
import com.example.data.model.CartItem
import com.example.data.model.CartTotals
import com.example.data.model.Category
import com.example.data.model.Product
import com.example.data.repository.GroceryRepository
import com.example.data.repository.SampleData
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class GroceryViewModel(application: Application) : AndroidViewModel(application) {

    private val repository: GroceryRepository = GroceryRepository(AppDatabase.getInstance(application))

    val categories: List<Category> = repository.getCategories()
    val allProducts: List<Product> = repository.getAllProducts()
    val featuredProducts: List<Product> = repository.getFeaturedProducts()
    val bestsellerProducts: List<Product> = repository.getBestsellerProducts()

    // Address
    val currentAddress: StateFlow<Address> = MutableStateFlow(SampleData.defaultAddress).asStateFlow()

    // Search
    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    val searchResults: StateFlow<List<Product>> = _searchQuery.combine(MutableStateFlow(allProducts)) { query, _ ->
        repository.searchProducts(query)
    }.stateIn(viewModelScope, SharingStarted.Lazily, allProducts)

    // Category Screen selection
    private val _selectedCategoryId = MutableStateFlow(categories.firstOrNull()?.id ?: "cat_fruits_veg")
    val selectedCategoryId: StateFlow<String> = _selectedCategoryId.asStateFlow()

    private val _selectedSubcategory = MutableStateFlow("All Fresh")
    val selectedSubcategory: StateFlow<String> = _selectedSubcategory.asStateFlow()

    val categoryProducts: StateFlow<List<Product>> = combine(
        _selectedCategoryId,
        _selectedSubcategory
    ) { catId, sub ->
        repository.getProductsByCategory(catId, sub)
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    // Cart and Totals
    val cartItems: StateFlow<List<CartItem>> = repository.observeCart()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val tipAmount = MutableStateFlow(20)
    val appliedCoupon = MutableStateFlow<String?>("GREENFIRST") // Preload promo coupon so users get discount right away!
    val couponError = MutableStateFlow<String?>(null)
    val recycleBottles = MutableStateFlow(true)
    val deliveryNotes = MutableStateFlow("")
    val selectedPaymentMethod = MutableStateFlow("UPI (Google Pay / PhonePe)")

    val cartTotals: StateFlow<CartTotals> = combine(
        cartItems,
        appliedCoupon,
        tipAmount,
        recycleBottles
    ) { items, coupon, tip, recycle ->
        repository.calculateTotals(items, coupon, tip, recycle)
    }.stateIn(
        viewModelScope,
        SharingStarted.WhileSubscribed(5000),
        CartTotals(0, 0, 0, 0, 0, 20, 0, null, 0, 0)
    )

    // Orders
    val orders: StateFlow<List<OrderEntity>> = repository.observeOrders()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _activeTrackingOrder = MutableStateFlow<OrderEntity?>(null)
    val activeTrackingOrder: StateFlow<OrderEntity?> = _activeTrackingOrder.asStateFlow()

    init {
        viewModelScope.launch {
            repository.seedInitialOrderIfEmpty()
        }
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun selectCategory(categoryId: String) {
        _selectedCategoryId.value = categoryId
        val cat = repository.getCategoryById(categoryId)
        _selectedSubcategory.value = cat?.subcategories?.firstOrNull() ?: "All"
    }

    fun selectSubcategory(sub: String) {
        _selectedSubcategory.value = sub
    }

    fun getProduct(productId: String): Product? {
        return repository.getProductById(productId)
    }

    fun addToCart(product: Product, qty: Int = 1) {
        viewModelScope.launch {
            repository.addToCart(product, qty)
        }
    }

    fun updateCartQuantity(productId: String, newQty: Int) {
        viewModelScope.launch {
            repository.updateCartQuantity(productId, newQty)
        }
    }

    fun removeFromCart(productId: String) {
        viewModelScope.launch {
            repository.removeFromCart(productId)
        }
    }

    fun clearCart() {
        viewModelScope.launch {
            repository.clearCart()
        }
    }

    fun setTip(tip: Int) {
        tipAmount.value = tip
    }

    fun toggleBottleRecycle() {
        recycleBottles.value = !recycleBottles.value
    }

    fun applyCoupon(code: String) {
        if (code.trim().equals("GREENFIRST", ignoreCase = true)) {
            appliedCoupon.value = "GREENFIRST"
            couponError.value = null
        } else {
            couponError.value = "Invalid coupon code. Try GREENFIRST"
        }
    }

    fun removeCoupon() {
        appliedCoupon.value = null
        couponError.value = null
    }

    fun selectPaymentMethod(method: String) {
        selectedPaymentMethod.value = method
    }

    fun placeOrder(onSuccess: (String) -> Unit) {
        viewModelScope.launch {
            val items = cartItems.value
            if (items.isEmpty()) return@launch

            val totals = cartTotals.value
            val address = currentAddress.value
            val orderNumber = repository.placeOrder(
                items = items,
                totals = totals,
                address = address,
                paymentMethod = selectedPaymentMethod.value
            )
            val createdOrder = repository.getOrderByNumber(orderNumber)
            _activeTrackingOrder.value = createdOrder
            onSuccess(orderNumber)
        }
    }

    fun setTrackingOrder(orderNumber: String) {
        viewModelScope.launch {
            val order = repository.getOrderByNumber(orderNumber)
            _activeTrackingOrder.value = order
        }
    }

    fun advanceOrderStatus(orderNumber: String, newStatus: String) {
        viewModelScope.launch {
            repository.updateOrderStatus(orderNumber, newStatus)
            val updated = repository.getOrderByNumber(orderNumber)
            _activeTrackingOrder.value = updated
        }
    }
}
