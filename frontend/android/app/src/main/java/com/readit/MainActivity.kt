package com.readit

import android.content.Intent
import android.os.Bundle
import android.util.Log
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "Readit"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  /**
   * Fix for react-native-screens crash
   * https://github.com/software-mansion/react-native-screens/issues/17
   */
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(null)
    // Set activity reference for ImagePickerModule
    Log.d(TAG, "MainActivity created")
    ImagePickerModule.setCurrentActivity(this)
  }

  override fun onDestroy() {
    super.onDestroy()
    // Clear activity reference
    Log.d(TAG, "MainActivity destroyed")
    ImagePickerModule.setCurrentActivity(null)
  }

  /**
   * Handle activity results and delegate to native modules
   */
  override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
    Log.d(TAG, "onActivityResult - requestCode: $requestCode, resultCode: $resultCode")
    super.onActivityResult(requestCode, resultCode, data)
    
    // Delegate to ImagePickerModule
    ImagePickerModule.handleActivityResult(requestCode, resultCode, data)
  }
  
  companion object {
    private const val TAG = "MainActivity"
  }
}
