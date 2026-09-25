package com.example.data.model

data class Category(
    val id: String,
    val name: String,
    val slug: String,
    val description: String,
    val image: String,
    val icon: String = "eco",
    val itemCountText: String = "120+ Items",
    val subcategories: List<String> = emptyList()
)

data class Product(
    val id: String,
    val name: String,
    val slug: String,
    val brand: String,
    val categoryId: String,
    val subcategory: String,
    val description: String,
    val images: List<String>,
    val thumbnail: String,
    val unit: String,
    val quantity: String,
    val mrpINR: Int,
    val sellingPriceINR: Int,
    val discountPercentage: Int = if (mrpINR > sellingPriceINR) ((mrpINR - sellingPriceINR) * 100 / mrpINR) else 0,
    val stock: Int = 50,
    val available: Boolean = true,
    val vegetarian: Boolean = true, // Strict product rule: always true
    val ingredients: String = "",
    val nutritionalInfo: Map<String, String> = emptyMap(),
    val tags: List<String> = emptyList(),
    val featured: Boolean = false,
    val bestseller: Boolean = false,
    val badge: String = "",
    val rating: Double = 4.8,
    val reviewCount: Int = 120,
    val deliveryTimeText: String = "15-min delivery"
)

data class Address(
    val id: String,
    val name: String,
    val phone: String,
    val house: String,
    val street: String,
    val landmark: String,
    val city: String = "Bengaluru",
    val state: String = "Karnataka",
    val pincode: String = "560038",
    val addressType: String = "Home", // Home, Work, Other
    val isDefault: Boolean = true
) {
    val formatted: String
        get() = "$house, $street, $city, $pincode"
}

data class CartItem(
    val productId: String,
    val name: String,
    val image: String,
    val quantity: Int,
    val unitPriceINR: Int,
    val mrpINR: Int,
    val unit: String,
    val badge: String = ""
) {
    val totalPriceINR: Int get() = unitPriceINR * quantity
    val totalMrpINR: Int get() = mrpINR * quantity
    val savingsINR: Int get() = (mrpINR - unitPriceINR) * quantity
}

data class CartTotals(
    val subtotalINR: Int,
    val mrpTotalINR: Int,
    val productSavingsINR: Int,
    val deliveryFeeINR: Int,
    val coldChainFeeINR: Int = 4,
    val tipINR: Int = 20,
    val couponDiscountINR: Int = 0,
    val couponCode: String? = null,
    val bottleReturnCreditINR: Int = 0,
    val totalINR: Int
)

data class OrderItem(
    val productId: String,
    val name: String,
    val image: String,
    val quantity: Int,
    val unitPriceINR: Int,
    val unit: String
)

data class Order(
    val id: String,
    val orderNumber: String,
    val items: List<OrderItem>,
    val subtotalINR: Int,
    val discountINR: Int,
    val deliveryFeeINR: Int,
    val coldChainFeeINR: Int,
    val tipINR: Int,
    val couponDiscountINR: Int,
    val totalINR: Int,
    val paymentMethod: String, // UPI, Card, Cash on Delivery
    val paymentStatus: String = "Completed",
    val orderStatus: String, // confirmed, processing, packed, out_for_delivery, delivered, cancelled
    val estimatedDeliveryTime: String,
    val deliveryAddress: String,
    val courierName: String = "Ramesh S.",
    val courierRating: Double = 4.9,
    val courierPhone: String = "+91 98765 43210",
    val verificationPin: String = "8492",
    val deliveryInstructions: String = "Leave at door / ring bell once. Please do not place directly on floor mat.",
    val createdAt: Long = System.currentTimeMillis()
)
