package com.example.data.remote

import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.Path

// Routes match backend/server.js and backend/src/routes/*.js
interface ApiService {
    @GET("api/categories")
    suspend fun getCategories(): ApiEnvelope<List<CategoryDto>>

    @GET("api/products")
    suspend fun getProducts(): ApiEnvelope<ProductsData>

    @POST("api/auth/login")
    suspend fun login(@Body body: LoginRequest): ApiEnvelope<AuthData>

    @POST("api/auth/register")
    suspend fun register(@Body body: RegisterRequest): ApiEnvelope<AuthData>

    @POST("api/orders")
    suspend fun createOrder(@Body body: CreateOrderRequest): ApiEnvelope<OrderDto>

    @GET("api/orders")
    suspend fun getOrders(): ApiEnvelope<List<OrderDto>>

    @PATCH("api/orders/{orderNumber}/status")
    suspend fun updateOrderStatus(
        @Path("orderNumber") orderNumber: String,
        @Body body: UpdateStatusRequest
    ): ApiEnvelope<OrderDto>
}
