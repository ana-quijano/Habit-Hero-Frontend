import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

// Simulate auth state (you'll replace this later)
const isSignedIn = false; // set to true to test home redirect

export default function Index() {
  useEffect(() => {
    if (isSignedIn) {
      router.replace("/(tabs)/home"); // go to main app
    } else {
      router.replace("/(auth)/signin"); // go to sign in page
    }
  }, []);

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#121212",
      }}
    >
      <ActivityIndicator size="large" color="#fff" />
    </View>
  );
}
