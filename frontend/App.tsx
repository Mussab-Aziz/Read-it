import React from "react";
import { View, Text, Alert } from "react-native";
import { ENTRY_SCREEN } from "./src/config/entryScreen";

declare const global: any;

// Import all your screens here (add more as needed)
import YourPage from "./src/Screens/Notifications/ReaderNotificationSettings";

// Install a global JS error handler so runtime exceptions are shown in the emulator
const globalErrorHandler = (error: any, isFatal?: boolean) => {
  // Log to console for adb / metro
  // eslint-disable-next-line no-console
  console.error('Global JS error', error);
  try {
    Alert.alert('Unhandled JS Exception', `${error?.name || 'Error'}: ${error?.message || String(error)}\n\n${error?.stack || ''}`);
  } catch (e) {
    // ignore
  }
};

const ErrorUtilsAny: any = (global as any).ErrorUtils;
if (ErrorUtilsAny && typeof ErrorUtilsAny.setGlobalHandler === 'function') {
  ErrorUtilsAny.setGlobalHandler(globalErrorHandler);
}

// Map full paths → actual components
const SCREEN_MAP: Record<string, React.ComponentType<any>> = {
  "Notifications/ReaderNotificationSettings": YourPage,

  // Add more like:
  // "Module2/SomeScreen": SomeScreenComponent
};

export default function App() {
  const SelectedScreen = SCREEN_MAP[ENTRY_SCREEN];

  if (!SelectedScreen) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 18, fontWeight: "600", textAlign: "center" }}>
          ❌ ERROR: Screen "{ENTRY_SCREEN}" not found.{"\n\n"}
          Add it to SCREEN_MAP in App.tsx.
        </Text>
      </View>
    );
  }

  return <SelectedScreen />;
}
