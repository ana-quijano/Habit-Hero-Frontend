// app/(auth)/signin.tsx
import { Href, Link } from "expo-router";
import React, { useState } from "react";
import { SafeAreaView, StyleSheet, View } from "react-native";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Typography } from "../../components/Typography";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";

export default function SignInScreen() {   // <-- DEFAULT EXPORT
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignIn = () => {
    alert(`Email: ${email}\nPassword: ${password}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Typography variant="header" bold style={styles.title}>
          Welcome Back, Farmer!
        </Typography>
        <Typography variant="body" style={styles.subtitle}>
          Sign in to manage your crops and earnings 🌱
        </Typography>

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

        <Button label="Sign In" onPress={handleSignIn} style={styles.button} />

        <View style={styles.linkRow}>
          <Typography variant="body" style={styles.linkText}>
            Don’t have an account?
          </Typography>
          <Link href={"/signup" as Href} style={styles.link}>
            <Typography variant="body" bold color={colors.accent}>
              Create one
            </Typography>
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, justifyContent: "center", paddingHorizontal: spacing.lg },
  title: { textAlign: "center", marginBottom: spacing.sm },
  subtitle: { textAlign: "center", marginBottom: spacing.lg, color: "#6e5b3f" },
  button: { marginTop: spacing.md, marginBottom: spacing.sm },

  // keep exactly one of each of these:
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

