import { useUser } from "@/context/UserContext";
import { Href, Link, router } from "expo-router";
import React, { useState } from "react";
import { ImageBackground, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableWithoutFeedback, View } from "react-native";
import { AnimatedIntro } from "../../components/AnimatedIntro";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Typography } from "../../components/Typography";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";


export default function SignInScreen() {
  const { setUserId, setUsername, setPoints } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  

  //const { setUser } = useUser();

  const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
  //  const baseUrl = "http://192.168.4.69:7098";

  const handleSignIn = async () => {
    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }

    try {
      const response = await fetch(`${baseUrl}/api/dashboard/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          StrUsername: email,
          StrPassword: password,
        }),
      });

      if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || "Invalid email or password on Expo Go");
      }

      const data = await response.json();
      console.log("✅ Sign-in success:", data);

      setUserId(data.intUserId);
      setUsername(data.strUsername);
      setPoints(
        data.intPoints ?? data.points ?? data.totalPoints ?? 0
      );
      router.replace("/(tabs)/home");
    } catch (error: any) {
      alert(error.message || "Something went wrong while signing in.");
    }
  };

  return (
    <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 1 : 0}
        >
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, padding: 0 }}
      keyboardShouldPersistTaps="handled"
    >
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <ImageBackground
        source={require("../../assets/images/background.png")} // 🌄 Same mountain/farm background
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.box}>
          {/* Decorative top section */}
          <AnimatedIntro />
        </View>
        <View style={styles.container}>
          {/* Input fields */}
          <Input
            placeholder="Username"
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
    </TouchableWithoutFeedback>
    </ScrollView>
    </KeyboardAvoidingView>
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
    paddingHorizontal: spacing.md,
    marginTop: spacing.xxl,
    borderColor: colors.accent,
    borderWidth: 2,
  },
  box: {
    alignItems: "flex-start",
  },
  logo: {
    width: 200,
    height: 200,
    marginBottom: spacing.md,
    justifyContent: "flex-start"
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
