package com.example.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "cart_items")
data class CartItemEntity(
    @PrimaryKey
    val productId: String,
    val name: String,
    val image: String,
    val quantity: Int,
    val unitPriceINR: Int,
    val mrpINR: Int,
    val unit: String,
    val badge: String = ""
)

@Entity(tableName = "orders")
data class OrderEntity(
    @PrimaryKey
    val orderNumber: String,
    val itemsSummary: String,
    val itemsCount: Int,
    val subtotalINR: Int,
    val discountINR: Int,
    val deliveryFeeINR: Int,
    val coldChainFeeINR: Int,
    val tipINR: Int,
    val couponDiscountINR: Int,
    val totalINR: Int,
    val paymentMethod: String,
    val paymentStatus: String,
    val orderStatus: String,
    val estimatedDeliveryTime: String,
    val deliveryAddress: String,
    val courierName: String,
    val courierRating: Double,
    val verificationPin: String,
    val createdAt: Long
)

// Cached catalog from the backend. The full model is stored as JSON so the offline cache never drifts from the API shape.
@Entity(tableName = "cached_categories")
data class CachedCategoryEntity(
    @PrimaryKey
    val id: String,
    val json: String
)

@Entity(tableName = "cached_products")
data class CachedProductEntity(
    @PrimaryKey
    val id: String,
    val json: String
)
