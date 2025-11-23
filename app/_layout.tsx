import { UserProvider } from "@/context/UserContext";
import { PressStart2P_400Regular, useFonts } from "@expo-google-fonts/press-start-2p";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { UserProvider } from "../context/UserContext";

// Prevent the splash screen from auto-hiding before fonts load
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PressStart2P_400Regular,
    Stardew: require("../assets/fonts/StardewValleyALLCAPS.ttf")
  });


  useEffect(() => {
    if (fontsLoaded) {
      // Once fonts are loaded, hide splash screen safely
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null; // Don’t render app until fonts are ready
  }

  return (
    <UserProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* This Stack automatically renders a <Slot /> for nested routes */}
      </Stack>
    </UserProvider>
  );
}
