package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.example.ui.components.GreenlyBottomNav
import com.example.ui.screens.AuthScreen
import com.example.ui.screens.CartScreen
import com.example.ui.screens.CategoriesScreen
import com.example.ui.screens.CategoryProductsScreen
import com.example.ui.screens.HomeScreen
import com.example.ui.screens.OrderTrackingScreen
import com.example.ui.screens.OrdersHistoryScreen
import com.example.ui.screens.ProductDetailScreen
import com.example.ui.screens.ProfileScreen
import com.example.ui.screens.SplashScreen
import com.example.ui.theme.GreenlyTheme
import com.example.ui.viewmodel.GroceryViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: GroceryViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            GreenlyTheme {
                GreenlyApp(viewModel = viewModel)
            }
        }
    }
}

@Composable
fun GreenlyApp(viewModel: GroceryViewModel) {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = navBackStackEntry?.destination?.route ?: "home"

    val cartItems by viewModel.cartItems.collectAsState()
    val totalCartCount = cartItems.sumOf { it.quantity }

    val showBottomBar = currentDestination in listOf("home", "categories", "orders", "profile", "cart")

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        bottomBar = {
            if (showBottomBar) {
                GreenlyBottomNav(
                    currentRoute = currentDestination,
                    onNavigate = { route ->
                        navController.navigate(route) {
                            popUpTo(navController.graph.findStartDestination().id) {
                                saveState = true
                            }
                            launchSingleTop = true
                            restoreState = true
                        }
                    },
                    cartItemCount = totalCartCount
                )
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = "splash",
            modifier = Modifier.padding(innerPadding)
        ) {
            composable("splash") {
                SplashScreen(
                    onTimeout = {
                        navController.navigate("home") {
                            popUpTo("splash") { inclusive = true }
                        }
                    }
                )
            }

            composable("home") {
                HomeScreen(
                    viewModel = viewModel,
                    onProductClick = { product ->
                        navController.navigate("product_detail/${product.id}")
                    },
                    onCategoryClick = { category ->
                        viewModel.selectCategory(category.id)
                        navController.navigate("category_products")
                    },
                    onViewCartClick = {
                        navController.navigate("cart")
                    }
                )
            }

            composable("categories") {
                CategoriesScreen(
                    viewModel = viewModel,
                    onCategoryClick = { category ->
                        viewModel.selectCategory(category.id)
                        navController.navigate("category_products")
                    },
                    onViewCartClick = {
                        navController.navigate("cart")
                    }
                )
            }

            composable("category_products") {
                CategoryProductsScreen(
                    viewModel = viewModel,
                    onBackClick = { navController.popBackStack() },
                    onProductClick = { product ->
                        navController.navigate("product_detail/${product.id}")
                    },
                    onViewCartClick = {
                        navController.navigate("cart")
                    }
                )
            }

            composable(
                route = "product_detail/{productId}",
                arguments = listOf(navArgument("productId") { type = NavType.StringType })
            ) { backStackEntry ->
                val productId = backStackEntry.arguments?.getString("productId") ?: ""
                ProductDetailScreen(
                    productId = productId,
                    viewModel = viewModel,
                    onBackClick = { navController.popBackStack() },
                    onViewCartClick = { navController.navigate("cart") }
                )
            }

            composable("cart") {
                CartScreen(
                    viewModel = viewModel,
                    onBackClick = { navController.popBackStack() },
                    onOrderPlaced = { orderNumber ->
                        navController.navigate("order_tracking/$orderNumber") {
                            popUpTo("home")
                        }
                    },
                    onExploreClick = {
                        navController.navigate("categories")
                    }
                )
            }

            composable(
                route = "order_tracking/{orderNumber}",
                arguments = listOf(navArgument("orderNumber") { type = NavType.StringType })
            ) { backStackEntry ->
                val orderNumber = backStackEntry.arguments?.getString("orderNumber") ?: ""
                OrderTrackingScreen(
                    orderNumber = orderNumber,
                    viewModel = viewModel,
                    onBackClick = {
                        if (!navController.popBackStack()) {
                            navController.navigate("home")
                        }
                    }
                )
            }

            composable("orders") {
                OrdersHistoryScreen(
                    viewModel = viewModel,
                    onTrackOrder = { orderNumber ->
                        navController.navigate("order_tracking/$orderNumber")
                    },
                    onProductClick = { product ->
                        navController.navigate("product_detail/${product.id}")
                    },
                    onViewCartClick = {
                        navController.navigate("cart")
                    }
                )
            }

            composable("profile") {
                ProfileScreen(
                    viewModel = viewModel,
                    onSignInClick = { navController.navigate("auth") }
                )
            }

            composable("auth") {
                AuthScreen(
                    viewModel = viewModel,
                    onBackClick = { navController.popBackStack() },
                    onSignedIn = { navController.popBackStack() }
                )
            }
        }
    }
}
