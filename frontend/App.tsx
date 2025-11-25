import React from "react";
import { View, Text } from "react-native";
import { ENTRY_SCREEN } from "./src/config/entryScreen";

// Import all your screens here (add more as needed)
<<<<<<< HEAD
import YourPage from "./src/Screens/Uploads/UploadBook";
=======
import YourPage from "./src/Screens/Account/PurchasedBook";
>>>>>>> c9c9064007e682b32c171e0fdc81ce979480aaf3


// Map full paths → actual components
const SCREEN_MAP: Record<string, React.ComponentType<any>> = {
<<<<<<< HEAD
  "Uploads/UploadBook": YourPage,
=======
  "Account/PurchasedBook": YourPage,
>>>>>>> c9c9064007e682b32c171e0fdc81ce979480aaf3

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
