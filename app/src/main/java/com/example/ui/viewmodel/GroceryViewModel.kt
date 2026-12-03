package com.example.ui.viewmodel

import android.app.Application
import android.widget.Toast
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.local.AppDatabase
import com.example.data.local.OrderEntity
import com.example.data.model.Address
import com.example.data.model.CartItem
import com.example.data.model.CartTotals
import com.example.data.model.Category
import com.example.data.model.Product
import com.example.data.remote.ApiClient
import com.example.data.remote.SessionStore
import com.example.data.remote.UserDto
import com.example.data.repository.GroceryRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class GroceryViewModel(application: Application) : AndroidViewModel(application) {

    private val session = SessionStore(application)
    private val repository: GroceryRepository =
        GroceryRepository(AppDatabase.getInstance(application), ApiClient.create(session), session)

    // Catalog (loaded from the backend, cached in Room). Compose state so screens update when data arrives.
    var categories: List<Category> by mutableStateOf(emptyList())
        private set
    var allProducts: List<Product> by mutableStateOf(emptyList())
        private set
    var featuredProducts: List<Product> by mutableStateOf(emptyList())
        private set
    var bestsellerProducts: List<Product> by mutableStateOf(emptyList())
        private set

    // Bumped whenever the catalog changes so search and category lists recompute.
    private val catalogVersion = MutableStateFlow(0)

    // Signed-in user (null = guest)
    private val _currentUser = MutableStateFlow<UserDto?>(session.user)
    val currentUser: StateFlow<UserDto?> = _currentUser.asStateFlow()

    // Delivery details come from the signed-in user. There is no address entry screen yet.
    val currentAddress: StateFlow<Address> = _currentUser.map { buildAddress(it) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, buildAddress(session.user))

    // Search
    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    val searchResults: StateFlow<List<Product>> = _searchQuery.combine(catalogVersion) { query, _ ->
        repository.searchProducts(query)
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    // Category Screen selection
    private val _selectedCategoryId = MutableStateFlow("cat_fruits_veg")
    val selectedCategoryId: StateFlow<String> = _selectedCategoryId.asStateFlow()

    private val _selectedSubcategory = MutableStateFlow("All Fresh")
    val selectedSubcategory: StateFlow<String> = _selectedSubcategory.asStateFlow()

    val categoryProducts: StateFlow<List<Product>> = combine(
        _selectedCategoryId,
        _selectedSubcategory,
        catalogVersion
    ) { catId, sub, _ ->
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
            repository.loadCachedCatalog()
            publishCatalog()
            if (repository.refreshCatalog()) {
                publishCatalog()
            }
            repository.refreshOrders()
        }
    }

    private fun publishCatalog() {
        categories = repository.getCategories()
        allProducts = repository.getAllProducts()
        featuredProducts = repository.getFeaturedProducts()
        bestsellerProducts = repository.getBestsellerProducts()
        if (categories.isNotEmpty() && categories.none { it.id == _selectedCategoryId.value }) {
            _selectedCategoryId.value = categories.first().id
        }
        catalogVersion.value = catalogVersion.value + 1
    }

    private fun buildAddress(user: UserDto?): Address {
        return Address(
            id = "local_address",
            name = user?.name ?: "Guest",
            phone = user?.phone ?: "",
            house = "Delivery address not set",
            street = "",
            landmark = "",
            city = "",
            state = "",
            pincode = ""
        )
    }

    private fun showMessage(message: String) {
        Toast.makeText(getApplication(), message, Toast.LENGTH_LONG).show()
    }

    // Auth. onResult gets null on success or an error message.
    fun login(email: String, password: String, onResult: (String?) -> Unit) {
        viewModelScope.launch {
            try {
                _currentUser.value = repository.login(email, password)
                repository.refreshOrders()
                onResult(null)
            } catch (e: Exception) {
                onResult(e.message ?: "Could not sign in. Check your connection.")
            }
        }
    }

    fun register(name: String, email: String, phone: String, password: String, onResult: (String?) -> Unit) {
        viewModelScope.launch {
            try {
                _currentUser.value = repository.register(name, email, phone, password)
                repository.refreshOrders()
                onResult(null)
            } catch (e: Exception) {
                onResult(e.message ?: "Could not register. Check your connection.")
            }
        }
    }

    fun logout() {
        viewModelScope.launch {
            repository.logout()
            _currentUser.value = null
            _activeTrackingOrder.value = null
            repository.refreshOrders()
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
            try {
                val orderNumber = repository.placeOrder(
                    items = items,
                    totals = totals,
                    address = address,
                    paymentMethod = selectedPaymentMethod.value
                )
                val createdOrder = repository.getOrderByNumber(orderNumber)
                _activeTrackingOrder.value = createdOrder
                onSuccess(orderNumber)
            } catch (e: Exception) {
                showMessage(e.message ?: "Could not place the order. Check your connection.")
            }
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
            try {
                repository.updateOrderStatus(orderNumber, newStatus)
                val updated = repository.getOrderByNumber(orderNumber)
                _activeTrackingOrder.value = updated
            } catch (e: Exception) {
                showMessage(e.message ?: "Could not update the order status.")
            }
        }
    }
}
