import { Button } from "@/components/Button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { colors } from "@/theme/colors"; // uses your theme
import { spacing } from "@/theme/spacing";
import { Href, Link } from "expo-router";
import React from "react";
import { Image, ImageBackground, ScrollView, StyleSheet, View } from "react-native";

export default function HomeScreen() {
  return (
    <ImageBackground
      source={require("@/assets/images/background.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} pointerEvents="box-none">
        {/* Welcome Header */}
        <ThemedView style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Welcome, Farmer!
          </ThemedText>
          <ThemedText type="subtitle" style={styles.subtitle}>
            What would you like to grow today? 🌱
          </ThemedText>
        </ThemedView>

        {/* Avatar Section */}
        <View style={styles.avatarContainer}>
          <Image
            source={require("@/assets/images/player.png")}
            style={styles.avatar}
            resizeMode="contain"
          />
        </View>

        {/* Menu Buttons */}
        <View style={styles.menuContainer}>
          {/* Profile */}
          <Link href={"/profile" as Href} asChild>
            <Button label="Profile" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link>

          {/* Habits */}
          <Link href={"/habits" as Href} asChild>
            <Button label="Habits" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link>

          {/* Quests */}
          <Link href={"/quests" as Href} asChild>
            <Button label="Quests" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link>

          {/* Avatar */}
          <Link href={"/avatar" as Href} asChild>
            <Button label="Avatar" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link>

          {/* Leaderboard */}
          <Link href={"/leaderboard" as Href} asChild>
            <Button label="Leaderboard" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link>

          {/* Shop */}
          <Link href={"/shop" as Href} asChild>
            <Button label="Shop" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: spacing.xl,
  },
  header: {
    marginBottom: spacing.lg,
    alignItems: "center",
  },
  title: {
    color: colors.textDark,
    fontSize: 28,
    textAlign: "center",
  },
  subtitle: {
    color: "#6e5b3f",
    marginTop: spacing.xs,
    textAlign: "center",
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 120,
    height: 120,
  },
  menuContainer: {
    width: "85%",
    alignItems: "center",
    gap: spacing.xl,
  },
  menuButton: {
    backgroundColor: colors.primary,
    width: "100%",
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.darksecondary,
    alignItems: "center",
  },
  menuText: {
    fontSize: 16,
    color: "#3B3B3B",
    textAlign: "center",
  },
  footerIcons: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  icon: {
    width: 40,
    height: 40,
  },
});
