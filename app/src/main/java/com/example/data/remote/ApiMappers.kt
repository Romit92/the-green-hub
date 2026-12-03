package com.example.data.remote

import com.example.data.local.OrderEntity
import com.example.data.model.Category
import com.example.data.model.Product

fun CategoryDto.toCategory(): Category? {
    val cid = categoryId ?: return null
    return Category(
        id = cid,
        name = name ?: "",
        slug = slug ?: cid,
        description = description ?: "",
        image = image ?: "",
        icon = icon ?: "eco",
        itemCountText = itemCountText ?: "",
        subcategories = subcategories ?: emptyList()
    )
}

fun ProductDto.toProduct(): Product? {
    val pid = productId ?: mongoId ?: return null
    val mrp = (mrpINR ?: 0.0).toInt()
    val selling = (sellingPriceINR ?: 0.0).toInt()
    val firstImage = images?.firstOrNull() ?: ""
    return Product(
        id = pid,
        name = name ?: "",
        slug = slug ?: pid,
        brand = brand ?: "",
        categoryId = categoryId ?: "",
        subcategory = subcategory ?: "",
        description = description ?: "",
        images = images ?: emptyList(),
        thumbnail = thumbnail ?: firstImage,
        unit = unit ?: "",
        quantity = quantity ?: "",
        mrpINR = mrp,
        sellingPriceINR = selling,
        discountPercentage = (discountPercentage ?: if (mrp > selling && mrp > 0) ((mrp - selling) * 100 / mrp).toDouble() else 0.0).toInt(),
        stock = stock ?: 50,
        available = available ?: true,
        vegetarian = vegetarian ?: true,
        ingredients = ingredients ?: "",
        nutritionalInfo = nutritionalInfo ?: emptyMap(),
        tags = tags ?: emptyList(),
        featured = featured ?: false,
        bestseller = bestseller ?: false,
        badge = badge ?: "",
        rating = rating ?: 4.8,
        reviewCount = (reviewCount ?: 0.0).toInt(),
        deliveryTimeText = deliveryTimeText ?: "15-min delivery"
    )
}

fun OrderDto.toEntity(): OrderEntity? {
    val number = orderNumber ?: return null
    return OrderEntity(
        orderNumber = number,
        itemsSummary = itemsSummary ?: "",
        itemsCount = itemsCount ?: 0,
        subtotalINR = (subtotalINR ?: 0.0).toInt(),
        discountINR = (productSavingsINR ?: 0.0).toInt(),
        deliveryFeeINR = (deliveryFeeINR ?: 0.0).toInt(),
        coldChainFeeINR = (coldChainFeeINR ?: 0.0).toInt(),
        tipINR = (tipINR ?: 0.0).toInt(),
        couponDiscountINR = (couponDiscountINR ?: 0.0).toInt(),
        totalINR = (totalINR ?: 0.0).toInt(),
        paymentMethod = paymentMethod ?: "",
        paymentStatus = paymentStatus ?: "",
        orderStatus = orderStatus ?: "confirmed",
        estimatedDeliveryTime = estimatedDeliveryTime ?: "",
        deliveryAddress = deliveryAddress?.formattedAddress ?: "",
        courierName = courier?.name ?: "",
        courierRating = courier?.rating ?: 0.0,
        verificationPin = verificationPin ?: "",
        createdAt = parseCreatedAt(createdAt)
    )
}

private fun parseCreatedAt(value: String?): Long {
    if (value == null) return System.currentTimeMillis()
    return try {
        java.time.Instant.parse(value).toEpochMilli()
    } catch (e: Exception) {
        System.currentTimeMillis()
    }
}
