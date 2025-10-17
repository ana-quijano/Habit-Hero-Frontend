import { Href, Link } from "expo-router";
import React, { useState } from "react";
import { Image, ImageBackground, SafeAreaView, StyleSheet, View } from "react-native";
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
      // ⚠️ Replace localhost with your computer’s local IPv4 (from `ipconfig`)
      const url = `http://localhost:7098/api/dashboard/signup/${encodeURIComponent(
        username
      )}/${encodeURIComponent(email)}/${encodeURIComponent(
        password
      )}/${encodeURIComponent(confirmPassword)}`;

      const response = await fetch(url, {
        method: "GET",
      });

      const message = await response.text();

      if (response.ok) {
        alert(message);
      } else {
        alert(message);
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ImageBackground
        source={require("../../assets/images/background.png")} // same farm background
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.container}>
          {/* Logo or Decorative Art */}
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          {/* Title */}
          <Typography variant="header" bold style={styles.title}>
            Join the Farm!
          </Typography>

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
            label="Start Growing"
            onPress={handleSignUp}
            style={styles.button}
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
    backgroundColor: "rgba(255, 255, 255, 0.85)",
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
