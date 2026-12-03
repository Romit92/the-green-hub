package com.example.data.remote

import android.content.Context
import com.google.gson.Gson
import java.util.UUID

// Keeps the login token, the signed-in user and an anonymous guest id (the backend keys guest orders by it).
class SessionStore(context: Context) {

    private val prefs = context.applicationContext.getSharedPreferences("greenly_session", Context.MODE_PRIVATE)
    private val gson = Gson()

    val token: String?
        get() = prefs.getString("token", null)

    val user: UserDto?
        get() = prefs.getString("user", null)?.let {
            try {
                gson.fromJson(it, UserDto::class.java)
            } catch (e: Exception) {
                null
            }
        }

    val guestId: String
        get() {
            val existing = prefs.getString("guest_id", null)
            if (existing != null) return existing
            val created = "guest_" + UUID.randomUUID().toString()
            prefs.edit().putString("guest_id", created).apply()
            return created
        }

    fun save(token: String, user: UserDto) {
        prefs.edit().putString("token", token).putString("user", gson.toJson(user)).apply()
    }

    fun clear() {
        prefs.edit().remove("token").remove("user").apply()
    }
}
