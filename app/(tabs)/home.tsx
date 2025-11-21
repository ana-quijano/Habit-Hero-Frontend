import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useUser } from "@/context/UserContext";
import { colors } from "@/theme/colors"; // uses your theme
import { spacing } from "@/theme/spacing";
import { Href, Link } from "expo-router";
import React from "react";
import { ImageBackground, ScrollView, StyleSheet, View } from "react-native";


export default function HomeScreen() {

  // const { userId, username } = useLocalSearchParams<{ userId?: string; username?: string }>();
  const { user } = useUser();
  const userId = user?.userId ?? 0;
  const username = user?.username

  return (
    <ImageBackground
      source={require("@/assets/images/background.png")}
      style={styles.background}
      resizeMode="cover"
    >
    
      <ScrollView contentContainerStyle={styles.scrollContainer} pointerEvents="box-none">        

        {/* Menu Buttons */}
        <View style={styles.menuContainer}>
          <View style={styles.icon}>
          </View>

          <Typography variant="header" bold style={{ marginTop: 1, paddingBottom: 50 }}>
            Hello, {username ?? "Hero"}!
          </Typography>

          {/* Profile */}
          <Link href={"/profile" as Href} asChild>
            <Button label="Profile" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link>

          {/* Habits */}
          {/* <Link href={"/habits" as Href} asChild>
            <Button label="Habits" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link> */}
          <Link href={{ pathname: "/habits", params: { userId: userId } }} asChild>
            <Button label="Habits" onPress={() => {}} variant="primary" style={styles.menuButton} />
          </Link>

          {/* Quests */}
          <Link href={"/quests" as Href} asChild>
            <Button label="Quests" onPress={() => { }} variant="primary" style={styles.menuButton} />
          </Link>

          {/* Avatar */}
          <Link href={{ pathname: "/avatar", params: { userId: userId } }} asChild>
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
          {/* Shop */}
          <Link href={"/signin" as Href} asChild>
            <Button label="Sign Out" onPress={() => { }} variant="primary" style={styles.menuButton} />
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
    gap: 20,
  },
  menuButton: {
    backgroundColor: colors.primary,
    width: "100%",
    paddingVertical: 20,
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
    height: 60,
  },
});
