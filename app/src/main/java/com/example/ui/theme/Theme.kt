package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val DarkColorScheme = darkColorScheme(
    primary = GreenlyPrimaryFixed,
    onPrimary = GreenlyOnPrimaryFixed,
    primaryContainer = GreenlyPrimaryContainer,
    onPrimaryContainer = GreenlyOnPrimaryContainer,
    secondary = GreenlySecondaryFixed,
    onSecondary = GreenlyOnSecondaryFixed,
    secondaryContainer = GreenlySecondaryContainer,
    onSecondaryContainer = GreenlyOnSecondaryContainer,
    tertiary = GreenlyTertiaryFixed,
    onTertiary = GreenlyOnTertiaryFixed,
    tertiaryContainer = GreenlyTertiaryContainer,
    onTertiaryContainer = GreenlyOnTertiaryContainer,
    background = GreenlyOnSurface,
    onBackground = GreenlySurface,
    surface = GreenlyOnSurface,
    onSurface = GreenlySurface,
    surfaceVariant = GreenlySurfaceVariant,
    onSurfaceVariant = GreenlyOnSurfaceVariant,
    outline = GreenlyOutline,
    outlineVariant = GreenlyOutlineVariant,
    error = GreenlyError,
    onError = GreenlyOnError
)

private val LightColorScheme = lightColorScheme(
    primary = GreenlyPrimary,
    onPrimary = GreenlyOnPrimary,
    primaryContainer = GreenlyPrimaryContainer,
    onPrimaryContainer = GreenlyOnPrimaryContainer,
    secondary = GreenlySecondary,
    onSecondary = GreenlyOnSecondary,
    secondaryContainer = GreenlySecondaryContainer,
    onSecondaryContainer = GreenlyOnSecondaryContainer,
    tertiary = GreenlyTertiary,
    onTertiary = GreenlyOnTertiary,
    tertiaryContainer = GreenlyTertiaryContainer,
    onTertiaryContainer = GreenlyOnTertiaryContainer,
    background = GreenlySurface,
    onBackground = GreenlyOnSurface,
    surface = GreenlySurface,
    onSurface = GreenlyOnSurface,
    surfaceVariant = GreenlySurfaceVariant,
    onSurfaceVariant = GreenlyOnSurfaceVariant,
    surfaceContainerLowest = GreenlySurfaceContainerLowest,
    surfaceContainerLow = GreenlySurfaceContainerLow,
    surfaceContainer = GreenlySurfaceContainer,
    surfaceContainerHigh = GreenlySurfaceContainerHigh,
    surfaceContainerHighest = GreenlySurfaceContainerHighest,
    outline = GreenlyOutline,
    outlineVariant = GreenlyOutlineVariant,
    error = GreenlyError,
    onError = GreenlyOnError
)

@Composable
fun GreenlyTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
