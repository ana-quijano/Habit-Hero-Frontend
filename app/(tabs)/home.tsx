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
      <ScrollView contentContainerStyle={styles.scrollContainer}>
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
          {/* <Link href = {"/profile" as Href} asChild>
            <View style={styles.menuButton}>
              <ThemedText type="link" style={styles.menuText}>Profile</ThemedText>
            </View>
          </Link> */}
          <Link href = {"/profile" as Href} asChild>
            <View style={styles.menuButton}>
                
            </View>
          </Link>

          <Link href = {"/habits" as Href} asChild>
            <View style={styles.menuButton}>
              <ThemedText type="link" style={styles.menuText}>Habits</ThemedText>
            </View>
          </Link>

          <Link href = {"/quests" as Href} asChild>
            <View style={styles.menuButton}>
              <ThemedText type="link" style={styles.menuText}>Habit Quest</ThemedText>
            </View>
          </Link>

          <Link href = {"/avatar" as Href} asChild>
            <View style={styles.menuButton}>
              <ThemedText type="link" style={styles.menuText}>Avatar</ThemedText>
            </View>
          </Link>

          <Link href = {"/leaderboard" as Href} asChild>
            <View style={styles.menuButton}>
              <ThemedText type="link" style={styles.menuText}>Leaderboard</ThemedText>
            </View>
          </Link>

          <Link href = {"/shop" as Href} asChild>
            <View style={styles.menuButton}>
              <ThemedText type="link" style={styles.menuText}>Shop</ThemedText>
            </View>
          </Link>
        </View>

        {/* Decorative Footer */}
        <View style={styles.footerIcons}>
          <Image source={require("@/assets/crops/Eggplant.png")} style={styles.icon} />
          <Image source={require("@/assets/crops/Grape.png")} style={styles.icon} />
          <Image source={require("@/assets/crops/Melon.png")} style={styles.icon} />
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
    gap: spacing.md,
  },
  menuButton: {
    backgroundColor: "#A6C48A",
    width: "100%",
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#6D9152",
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
