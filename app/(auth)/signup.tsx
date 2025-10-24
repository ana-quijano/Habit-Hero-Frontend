import { AnimatedIntro } from "@/components/AnimatedIntro";
import { textsizing } from "@/theme/textsizing";
import { Href, Link } from "expo-router";
import React, { useState } from "react";
import { ImageBackground, Keyboard, StyleSheet, TouchableWithoutFeedback, View } from "react-native";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Typography } from "../../components/Typography";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
export default function SignUpScreen() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSignUp = async () => {
    try {
      const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net"
      //const baseUrl = "http://192.168.137.1:7098"
      // 🔍 Test basic internet connectivity first
      try {
        const googleTest = await fetch("https://google.com");
        console.log("✅ Fetch to Google OK:", googleTest.status);
      } catch (e) {
        console.log("❌ Google fetch failed:", e);
        alert("Google test failed — your device can't make HTTPS requests from Expo Go.");
        return; // stop here if even Google fails
      }

      // 🔹 Now your actual signup call
      const url = `${baseUrl}/api/dashboard/signup/${encodeURIComponent(
        username
      )}/${encodeURIComponent(email)}/${encodeURIComponent(
        password
      )}/${encodeURIComponent(confirmPassword)}`;

      console.log("📡 Fetching:", url);

      const response = await fetch(url, {
        method: "GET",
      });

      console.log("Response object:", response);

      const message = await response.text();
      console.log("Response text:", message);

      if (response.ok) {
        alert("✅ " + message);
      } else {
        alert("⚠️ " + message);
      }
    } catch (error: any) {
      console.log("🔥 Signup error:", JSON.stringify(error));
      alert("Network or fetch error: " + error.message);
    }
  };


  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <ImageBackground
        source={require("../../assets/images/background.png")} // same farm background
        style={styles.background}
        resizeMode="cover"
      >
        <AnimatedIntro />
        <View style={styles.container}>
          {/* Subtitle */}
          <Typography variant="body" style={styles.subtitle}>
            Create an account to grow your habits 🌻
          </Typography>

          {/* Input fields */}
          <Input
            placeholder="Username"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />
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
          <Input
            placeholder="Confirm Password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          {/* Button */}
          <Button
            label="Create Account"
            onPress={handleSignUp}
            style={styles.button}
            textStyle={styles.smalltext}
          />

          {/* Bottom links */}
          <View style={styles.linkRow}>
            <Typography variant="body" style={styles.linkText}>
              Already have an account?
            </Typography>
            <Link href={"/signin" as Href} style={styles.link}>
              <Typography variant="body" bold color={colors.accent}>
                Sign in
              </Typography>
            </Link>
          </View>
        </View>
      </ImageBackground>
    </TouchableWithoutFeedback>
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
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderRadius: 12,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderColor: colors.accent,
    borderWidth: 2,
  },
  smalltext:{
    fontSize: textsizing.md,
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
    fontSize: 10,
  },
  link: {
    color: colors.accent,
  },
});
