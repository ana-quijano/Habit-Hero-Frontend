import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

export const AnimatedCrops = () => {
  // A shared value that moves the crops up and down slightly
  const bounce = useSharedValue(0);

  useEffect(() => {
    bounce.value = withRepeat(
      withTiming(-10, { duration: 1500 }),
      -1, // infinite
      true // reverse
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../assets/crops/Eggplant.png")}
        style={[styles.crop, animatedStyle]}
        resizeMode="contain"
      />
      <Animated.Image
        source={require("../assets/crops/Grape.png")}
        style={[styles.crop, animatedStyle]}
        resizeMode="contain"
      />
      <Animated.Image
        source={require("../assets/crops/Melon.png")}
        style={[styles.crop, animatedStyle]}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    marginTop: 30,
  },
  crop: {
    width: 50,
    height: 50,
    marginHorizontal: 10,
  },
});
