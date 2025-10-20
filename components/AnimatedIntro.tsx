import { colors } from "@/theme/colors";
import { textsizing } from "@/theme/textsizing";
import { typography } from "@/theme/typography";

import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

export const AnimatedIntro = () => {
  // A shared value that moves the Header up and down slightly
  const bounce = useSharedValue(0);

  useEffect(() => {
    bounce.value = withRepeat(
      withTiming(-70, { duration: 1000 }),
      -1, // infinite
      true // reverse
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.text, animatedStyle]}>
        HABIT 
        HERO
      </Animated.Text>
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
  text: {
    textAlign: "center",
    justifyContent: "flex-start",
    color: colors.textDark,
    fontSize: textsizing.xxl,
    fontFamily: typography.fontFamilies.stardewtitle,
    fontWeight: typography.weights.bold,

  },
});
