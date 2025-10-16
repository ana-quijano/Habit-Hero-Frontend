import { Href, Link, router } from "expo-router";
import React, { useState } from "react";
import { Image, ImageBackground, SafeAreaView, StyleSheet, View } from "react-native";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Typography } from "../../components/Typography";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // (Eventually you’ll validate credentials here)
  const handleSignIn = () => {
  // (Eventually you’ll validate credentials here)
  if (email && password) {
    // Example: after successful sign-in
    router.replace("/(tabs)/home");
  } else {
    alert("Please enter both email and password.");
  }
};

  return (
    <SafeAreaView style={styles.safe}>
      <ImageBackground
        source={require("../../assets/images/background.png")} // 🌄 Same mountain/farm background
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.container}>
          {/* Decorative top section */}
          <Image
            source={require("../../assets/images/logo.png")} // optional logo / pixel sun
            style={styles.logo}
            resizeMode="contain"
          />

          {/* Title */}
          <Typography variant="header" bold style={styles.title}>
            Welcome Back, Farmer!
          </Typography>

          {/* Subtitle */}
          <Typography variant="body" style={styles.subtitle}>
            Sign in to manage your crops and earnings 🌾
          </Typography>

          {/* Input fields */}
          <Input
            placeholder="Email Address"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <Input
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {/* Button */}
          <Button
            label="Sign In"
            onPress={handleSignIn}
            style={styles.button}
          />

          {/* Bottom links */}
          <View style={styles.linkRow}>
            <Typography variant="body" style={styles.linkText}>
              Need an account?
            </Typography>
            <Link href={"/signup" as Href} style={styles.link}>
              <Typography variant="body" bold color={colors.accent}>
                Sign up
              </Typography>
            </Link>
          </View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  background: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "85%",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.85)", // soft overlay for legibility
    borderRadius: 12,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderColor: colors.accent,
    borderWidth: 2,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: spacing.md,
  },
  title: {
    textAlign: "center",
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    textAlign: "center",
    color: "#6e5b3f",
    marginBottom: spacing.lg,
  },
  button: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    width: "100%",
  },
  linkRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.md,
  },
  linkText: {
    textAlign: "center",
    marginRight: 4,
  },
  link: {
    color: colors.accent,
  },
});
