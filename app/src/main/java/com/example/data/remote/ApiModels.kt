package com.example.data.remote

import com.google.gson.annotations.SerializedName

// Backend wraps every response as { success, message, data, currency } (see backend/src/utils/apiResponse.js).
// Fields are nullable because Gson does not apply Kotlin default values.
data class ApiEnvelope<T>(
    val success: Boolean?,
    val message: String?,
    val data: T?
)

data class CategoryDto(
    val categoryId: String?,
    val name: String?,
    val slug: String?,
    val description: String?,
    val image: String?,
    val icon: String?,
    val itemCountText: String?,
    val subcategories: List<String>?
)

data class ProductDto(
    @SerializedName("_id") val mongoId: String?,
    val productId: String?,
    val name: String?,
    val slug: String?,
    val brand: String?,
    val categoryId: String?,
    val subcategory: String?,
    val description: String?,
    val images: List<String>?,
    val thumbnail: String?,
    val unit: String?,
    val quantity: String?,
    val mrpINR: Double?,
    val sellingPriceINR: Double?,
    val discountPercentage: Double?,
    val stock: Int?,
    val available: Boolean?,
    val vegetarian: Boolean?,
    val ingredients: String?,
    val nutritionalInfo: Map<String, String>?,
    val tags: List<String>?,
    val featured: Boolean?,
    val bestseller: Boolean?,
    val badge: String?,
    val rating: Double?,
    val reviewCount: Double?,
    val deliveryTimeText: String?
)

data class ProductsData(
    val count: Int?,
    val products: List<ProductDto>?
)

data class UserDto(
    val id: String?,
    val name: String?,
    val email: String?,
    val phone: String?,
    val walletBalanceINR: Double?,
    val plasticSavedKg: Double?,
    val bottlesRecycled: Double?
)

data class AuthData(
    val user: UserDto?,
    val token: String?
)

data class LoginRequest(val email: String, val password: String)

data class RegisterRequest(
    val name: String,
    val email: String,
    val phone: String,
    val password: String
)

data class DeliveryAddressRequest(
    val name: String,
    val phone: String,
    val formattedAddress: String,
    val city: String,
    val pincode: String
)

data class CartItemRequest(
    val productId: String,
    val name: String,
    val thumbnail: String,
    val quantity: Int,
    val unit: String,
    val unitPriceINR: Int,
    val mrpINR: Int
)

// The backend recalculates all totals itself; tip, coupon and bottle recycling are the only inputs it takes.
data class CreateOrderRequest(
    val deliveryAddress: DeliveryAddressRequest,
    val paymentMethod: String,
    val cartItems: List<CartItemRequest>,
    val tipINR: Int,
    val couponCode: String?,
    val recycleBottles: Boolean
)

data class UpdateStatusRequest(val status: String)

data class OrderAddressDto(
    val formattedAddress: String?
)

data class CourierDto(
    val name: String?,
    val rating: Double?
)

data class OrderDto(
    val orderNumber: String?,
    val itemsSummary: String?,
    val itemsCount: Int?,
    val subtotalINR: Double?,
    val productSavingsINR: Double?,
    val deliveryFeeINR: Double?,
    val coldChainFeeINR: Double?,
    val tipINR: Double?,
    val couponDiscountINR: Double?,
    val totalINR: Double?,
    val paymentMethod: String?,
    val paymentStatus: String?,
    val orderStatus: String?,
    val estimatedDeliveryTime: String?,
    val deliveryAddress: OrderAddressDto?,
    val courier: CourierDto?,
    val verificationPin: String?,
    val createdAt: String?
)
