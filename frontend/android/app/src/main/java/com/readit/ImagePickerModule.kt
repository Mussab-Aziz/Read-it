package com.readit

import android.app.Activity
import android.content.Intent
import android.content.ActivityNotFoundException
import android.provider.MediaStore
import android.util.Log
import android.os.Handler
import android.os.Looper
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
        
        Log.d(TAG, "pickImage called. Activity: ${activity?.javaClass?.simpleName}, Promise: ${promise != null}")
        
        if (activity == null) {
            Log.e(TAG, "No activity found!")
            promise.reject("NO_ACTIVITY", "No activity found")
            return
        }

        sPromise = promise
        
        try {
            // Try the modern approach first (Android 13+)
            val intent = Intent(MediaStore.ACTION_PICK_IMAGES)
            intent.type = "image/*"
            Log.d(TAG, "Trying ACTION_PICK_IMAGES")
            activity.startActivityForResult(intent, REQUEST_CODE_PICK_IMAGE)
        } catch (e: ActivityNotFoundException) {
            Log.d(TAG, "ACTION_PICK_IMAGES not found, trying ACTION_GET_CONTENT")
            // Fallback to ACTION_GET_CONTENT
            try {
                val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                    type = "image/*"
                    addCategory(Intent.CATEGORY_OPENABLE)
                }
                activity.startActivityForResult(intent, REQUEST_CODE_PICK_IMAGE)
            } catch (e: ActivityNotFoundException) {
                Log.d(TAG, "ACTION_GET_CONTENT not found, trying ACTION_PICK")
                // Secondary fallback to ACTION_PICK
                try {
                    val intent = Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI).apply {
                        type = "image/*"
                    }
                    activity.startActivityForResult(intent, REQUEST_CODE_PICK_IMAGE)
                } catch (e: Exception) {
                    Log.e(TAG, "No image picker available: ${e.message}")
                    sPromise?.reject(
                        "E_PICKER_UNAVAILABLE",
                        "No image picker available on this device"
                    )
                    sPromise = null
                }
            }
        }
        
        // Set a 30-second timeout to reject the promise if no result received
        scheduleTimeoutReject(promise)
    }

    companion object {
        private const val TAG = "ImagePickerModule"
        private const val REQUEST_CODE_PICK_IMAGE = 1001
        private const val TIMEOUT_MILLIS = 30000L  // 30 seconds
        private var sPromise: Promise? = null
        private var sCurrentActivity: Activity? = null
        private var sTimeoutHandler: Handler? = null
        private var sTimeoutRunnable: Runnable? = null

        fun setCurrentActivity(activity: Activity?) {
            Log.d(TAG, "setCurrentActivity: ${activity?.javaClass?.simpleName}")
            sCurrentActivity = activity
        }

        private fun scheduleTimeoutReject(promise: Promise) {
            // Cancel any existing timeout
            if (sTimeoutHandler != null && sTimeoutRunnable != null) {
                sTimeoutHandler?.removeCallbacks(sTimeoutRunnable!!)
            }
            
            sTimeoutHandler = Handler(Looper.getMainLooper())
            sTimeoutRunnable = Runnable {
                if (sPromise === promise && sPromise != null) {
                    Log.d(TAG, "Image picker timeout after ${TIMEOUT_MILLIS}ms - rejecting promise")
                    sPromise?.reject("E_PICKER_TIMEOUT", "Image picker took too long")
                    sPromise = null
                    sTimeoutRunnable = null
                }
            }
            
            sTimeoutHandler?.postDelayed(sTimeoutRunnable!!, TIMEOUT_MILLIS)
        }

        fun handleActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
            Log.d(TAG, "handleActivityResult - requestCode: $requestCode, resultCode: $resultCode, hasData: ${data != null}, hasPromise: ${sPromise != null}")
            
            if (requestCode != REQUEST_CODE_PICK_IMAGE) {
                Log.d(TAG, "Request code doesn't match ($requestCode vs $REQUEST_CODE_PICK_IMAGE)")
                return
            }
            
            if (sPromise == null) {
                Log.d(TAG, "No promise pending")
                return
            }

            // SUCCESS: Image selected with RESULT_OK
            if (resultCode == Activity.RESULT_OK && data != null) {
                try {
                    val uri = data.data
                    Log.d(TAG, "Result OK, URI: $uri")
                    if (uri != null) {
                        val result = WritableNativeMap().apply {
                            putString("uri", uri.toString())
                            putString("path", uri.path)
                        }
                        Log.d(TAG, "Resolving with URI: $uri")
                        
                        // Cancel timeout before resolving
                        if (sTimeoutHandler != null && sTimeoutRunnable != null) {
                            sTimeoutHandler?.removeCallbacks(sTimeoutRunnable!!)
                            sTimeoutRunnable = null
                        }
                        
                        sPromise?.resolve(result)
                        sPromise = null
                    } else {
                        Log.e(TAG, "No image URI returned")
                        sPromise?.reject("E_NO_IMAGE_SELECTED", "No image URI returned")
                        sPromise = null
                    }
                } catch (e: Exception) {
                    Log.e(TAG, "Error parsing result: ${e.message}")
                    sPromise?.reject("E_RESULT_PARSE_ERROR", "Failed to parse image picker result: ${e.message}")
                    sPromise = null
                }
                return
            }

            // Handle result OK but with null data (shouldn't happen but fallback)
            if (resultCode == Activity.RESULT_OK && data == null) {
                Log.d(TAG, "Result OK but data is null - treating as cancellation")
                sPromise?.reject("E_NO_IMAGE_SELECTED", "No image selected")
                sPromise = null
                return
            }

            // CANCELED: User dismissed without selecting (resultCode == 0 or other non-OK)
            // Don't reject immediately - file picker might close and reopen
            if (resultCode == Activity.RESULT_CANCELED) {
                Log.d(TAG, "User cancelled image picking (result code 0) - keeping promise alive for potential reopen")
                // Don't clear promise yet - the file picker might reopen
                return
            }

            // Fallback for unexpected result codes
            Log.d(TAG, "Unexpected result. ResultCode: $resultCode, hasData: ${data != null} - rejecting")
            sPromise?.reject("E_PICKER_CANCELLED", "Image picking failed with unexpected result")
            sPromise = null
        }
    }
}

