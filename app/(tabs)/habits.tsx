import { AnimatedIntro } from "@/components/AnimatedIntro";
import { Typography } from "@/components/Typography";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { ImageBackground, Keyboard, StyleSheet, TouchableWithoutFeedback, View } from "react-native";

export default function AvatarScreen() {
    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <ImageBackground
                source={require("../../assets/images/background.png")} // same farm background
                style={styles.background}
                resizeMode="cover"
            >
                <AnimatedIntro />
                <View style={styles.scrollContainer}>
                    {/* Subtitle */}
                    <Typography variant="body" style={styles.subtitle}>
                        Create an account to grow your habits 🌻
                    </Typography>
                </View>
            </ImageBackground>
        </TouchableWithoutFeedback>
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
}
);