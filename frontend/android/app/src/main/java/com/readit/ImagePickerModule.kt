package com.readit

import android.app.Activity
import android.content.Intent
import android.content.ActivityNotFoundException
import android.provider.MediaStore
import com.facebook.react.bridge.*

/**
 * Native module for robust image picking with fallback support.
 * 
 * Attempts to use the modern MediaStore.ACTION_PICK_IMAGES (Android 13+)
 * and gracefully falls back to ACTION_GET_CONTENT or ACTION_PICK for older devices.
 */
class ImagePickerModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "ImagePickerModule"

    @ReactMethod
    fun pickImage(options: ReadableMap?, promise: Promise) {
        val activity = sCurrentActivity
        
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "No activity found")
            return
        }

        sPromise = promise
        
        try {
            // Try the modern approach first (Android 13+)
            val intent = Intent(MediaStore.ACTION_PICK_IMAGES)
            intent.type = "image/*"
            activity.startActivityForResult(intent, REQUEST_CODE_PICK_IMAGE)
        } catch (e: ActivityNotFoundException) {
            // Fallback to ACTION_GET_CONTENT
            try {
                val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                    type = "image/*"
                    addCategory(Intent.CATEGORY_OPENABLE)
                }
                activity.startActivityForResult(intent, REQUEST_CODE_PICK_IMAGE)
            } catch (e: ActivityNotFoundException) {
                // Secondary fallback to ACTION_PICK
                try {
                    val intent = Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI).apply {
                        type = "image/*"
                    }
                    activity.startActivityForResult(intent, REQUEST_CODE_PICK_IMAGE)
                } catch (e: Exception) {
                    sPromise?.reject(
                        "E_PICKER_UNAVAILABLE",
                        "No image picker available on this device"
                    )
                    sPromise = null
                }
            }
        }
    }

    companion object {
        private const val REQUEST_CODE_PICK_IMAGE = 1001
        private var sPromise: Promise? = null
        private var sCurrentActivity: Activity? = null

        fun setCurrentActivity(activity: Activity?) {
            sCurrentActivity = activity
        }

        fun handleActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
            if (requestCode != REQUEST_CODE_PICK_IMAGE || sPromise == null) {
                return
            }

            if (resultCode == Activity.RESULT_CANCELED) {
                sPromise?.reject("E_PICKER_CANCELLED", "User cancelled image picking")
                sPromise = null
                return
            }

            if (resultCode == Activity.RESULT_OK && data != null) {
                try {
                    val uri = data.data
                    if (uri != null) {
                        val result = WritableNativeMap().apply {
                            putString("uri", uri.toString())
                            putString("path", uri.path)
                        }
                        sPromise?.resolve(result)
                    } else {
                        sPromise?.reject("E_NO_IMAGE_SELECTED", "No image URI returned")
                    }
                } catch (e: Exception) {
                    sPromise?.reject("E_RESULT_PARSE_ERROR", "Failed to parse image picker result: ${e.message}")
                }
            } else {
                sPromise?.reject("E_PICKER_CANCELLED", "Image picking failed")
            }
            sPromise = null
        }
    }
}
