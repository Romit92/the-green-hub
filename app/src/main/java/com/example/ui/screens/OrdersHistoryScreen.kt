package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowForward
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ElectricBike
import androidx.compose.material.icons.filled.Replay
import androidx.compose.material.icons.outlined.Eco
import androidx.compose.material.icons.outlined.ReceiptLong
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.example.data.local.OrderEntity
import com.example.data.model.Product
import com.example.ui.components.FloatingCartBar
import com.example.ui.components.GreenlyTopBar
import com.example.ui.components.ProductCard
import com.example.ui.theme.GreenlyPrimary
import com.example.ui.theme.GreenlyPrimaryContainer
import com.example.ui.viewmodel.GroceryViewModel

@Composable
fun OrdersHistoryScreen(
    viewModel: GroceryViewModel,
    onTrackOrder: (String) -> Unit,
    onProductClick: (Product) -> Unit,
    onViewCartClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val orders by viewModel.orders.collectAsState()
    val cartItems by viewModel.cartItems.collectAsState()
    val cartTotals by viewModel.cartTotals.collectAsState()
    val totalCartCount = cartItems.sumOf { it.quantity }

    val activeOrder = orders.find { it.orderStatus == "out_for_delivery" }
    val pastOrders = orders.filter { it.orderStatus != "out_for_delivery" }

    Box(modifier = modifier.fillMaxSize().background(MaterialTheme.colorScheme.surface)) {
        Column(modifier = Modifier.fillMaxSize()) {
            GreenlyTopBar(
                locationTitle = "Indiranagar, Bengaluru",
                deliveryTime = "15 mins"
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Your Orders",
                    fontWeight = FontWeight.Bold,
                    fontSize = 20.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Surface(
                    color = Color(0xFFE8F5E9),
                    shape = RoundedCornerShape(8.dp)
                ) {
                    Text(
                        text = "${orders.size} Orders",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = GreenlyPrimary,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }

            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp),
                contentPadding = PaddingValues(bottom = 90.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Active In-Transit Order Card (if any)
                if (activeOrder != null) {
                    item {
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .clickable { onTrackOrder(activeOrder.orderNumber) }
                                .testTag("active_order_card"),
                            colors = CardDefaults.cardColors(containerColor = GreenlyPrimaryContainer)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Box(
                                            modifier = Modifier
                                                .size(36.dp)
                                                .background(Color(0xFF1B5E20), CircleShape),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.ElectricBike,
                                                contentDescription = "EV",
                                                tint = Color(0xFFA3F69C),
                                                modifier = Modifier.size(20.dp)
                                            )
                                        }
                                        Spacer(modifier = Modifier.width(10.dp))
                                        Column {
                                            Text(
                                                text = "IN TRANSIT • EV RIDER",
                                                fontWeight = FontWeight.Black,
                                                fontSize = 10.sp,
                                                color = Color(0xFFCBFFC2),
                                                letterSpacing = 0.5.sp
                                            )
                                            Text(
                                                text = "Arriving in ~11 mins",
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 15.sp,
                                                color = Color.White
                                            )
                                        }
                                    }

                                    Surface(
                                        color = Color.White,
                                        shape = RoundedCornerShape(8.dp)
                                    ) {
                                        Text(
                                            text = "TRACK LIVE",
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 10.sp,
                                            color = GreenlyPrimary,
                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(10.dp))

                                Text(
                                    text = "Order #${activeOrder.orderNumber} • ${activeOrder.itemsCount} items • ₹${activeOrder.totalINR}",
                                    fontSize = 12.sp,
                                    color = Color(0xFFE8F5E9)
                                )

                                Spacer(modifier = Modifier.height(6.dp))

                                Text(
                                    text = "Rider: ${activeOrder.courierName} • PIN: ${activeOrder.verificationPin}",
                                    fontSize = 11.sp,
                                    color = Color(0xFFCBFFC2)
                                )
                            }
                        }
                    }
                }

                // Quick Reorder Essentials Carousel
                item {
                    Column(modifier = Modifier.padding(top = 4.dp)) {
                        Text(
                            text = "Quick Reorder Essentials",
                            fontWeight = FontWeight.Bold,
                            fontSize = 15.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "Daily staples you order most frequently",
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.outline
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        LazyRow(
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            items(viewModel.bestsellerProducts.take(4)) { product ->
                                val inCart = cartItems.find { it.productId == product.id }
                                Box(modifier = Modifier.width(145.dp)) {
                                    ProductCard(
                                        product = product,
                                        cartQuantity = inCart?.quantity ?: 0,
                                        onProductClick = onProductClick,
                                        onAddToCart = { viewModel.addToCart(it) },
                                        onUpdateQuantity = { p, qty -> viewModel.updateCartQuantity(p.id, qty) }
                                    )
                                }
                            }
                        }
                    }
                }

                // Past Delivered Orders Title
                item {
                    Text(
                        text = "Past Orders",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(top = 6.dp)
                    )
                }

                // Past orders
                items(pastOrders) { order ->
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .clickable { onTrackOrder(order.orderNumber) }
                            .testTag("past_order_${order.orderNumber}"),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
                        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = Icons.Default.CheckCircle,
                                        contentDescription = "Delivered",
                                        tint = Color(0xFF2E7D32),
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = "Delivered",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 13.sp,
                                        color = Color(0xFF2E7D32)
                                    )
                                }

                                Text(
                                    text = "#${order.orderNumber}",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = MaterialTheme.colorScheme.outline
                                )
                            }

                            Spacer(modifier = Modifier.height(6.dp))

                            Text(
                                text = order.itemsSummary,
                                fontSize = 12.sp,
                                lineHeight = 16.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 2
                            )

                            Spacer(modifier = Modifier.height(10.dp))
                            HorizontalDivider(color = MaterialTheme.colorScheme.surfaceContainerHigh)
                            Spacer(modifier = Modifier.height(10.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "₹${order.totalINR} • ${order.paymentMethod}",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 14.sp,
                                    color = MaterialTheme.colorScheme.onSurface
                                )

                                OutlinedButton(
                                    onClick = { onTrackOrder(order.orderNumber) },
                                    shape = RoundedCornerShape(8.dp),
                                    border = BorderStroke(1.dp, GreenlyPrimary),
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = GreenlyPrimary),
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp),
                                    modifier = Modifier.height(32.dp)
                                ) {
                                    Text("View Details", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Floating Cart Bar
        FloatingCartBar(
            itemCount = totalCartCount,
            totalPriceINR = cartTotals.totalINR,
            onViewCartClick = onViewCartClick,
            modifier = Modifier.align(Alignment.BottomCenter)
        )
    }
}
