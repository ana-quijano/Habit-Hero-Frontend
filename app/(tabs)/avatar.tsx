import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import React from "react";
import { Image, ImageBackground, StyleSheet, View } from "react-native";

export default function AvatarPage() {
    return (

        <ImageBackground
            source={require("@/assets/images/background2.png")}
            style={styles.background}
            resizeMode="cover"
        >
            <View style={styles.box}>

            </View>
            <View style={styles.container}>

                {/* Avatar Section */}
                <View style={styles.avatarSection}>
                    <Image
                        source={require("@/assets/images/Dragon.png")}
                        style={styles.avatar}
                        resizeMode="contain"
                    />
                    <View style={styles.stats}>
                        <Typography variant="subheader" bold>
                            Dean the Dragon
                        </Typography>
                        <Typography variant="body" bold color={colors.textDark}>
                            ❤️ 100%
                        </Typography>
                    </View>
                </View>

                {/* Status Bars */}
                <View style={styles.statusContainer}>
                    <View style={styles.statusRow}>
                        <View style={styles.barOutline}>
                            <View style={[styles.barFill, { width: "90%" }]} />
                        </View>
                        <Typography variant="caption" bold>
                            HEALTH
                        </Typography>
                    </View>

                    <View style={styles.statusRow}>
                        <View style={styles.barOutline}>
                            <View style={[styles.barFill, { width: "75%", backgroundColor: "#45af41ff" }]} />
                        </View>
                        <Typography variant="caption" bold>
                            HAPPINESS
                        </Typography>
                    </View>
                </View>

                {/* Inventory */}
                <Typography variant="subheader" bold style={styles.inventoryTitle}>
                    INVENTORY
                </Typography>

                <View style={styles.inventoryRow}>
                    <Image source={require("@/assets/crops/Tomato.png")} style={styles.item} />
                    <Image source={require("@/assets/crops/Red_Cabbage.png")} style={styles.item} />
                    <Image source={require("@/assets/crops/Corn.png")} style={styles.item} />
                    <Image source={require("@/assets/crops/Strawberry.png")} style={styles.item} />
                    <Image source={require("@/assets/crops/Potato.png")} style={styles.item} />
                </View>

                {/* Create Button */}
                <Button
                    label="Create New"
                    onPress={() => console.log("Create New Avatar")}
                    style={styles.createButton}
                />
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
    },
    container: {
        alignItems: "center",
        paddingVertical: spacing.xl,
        backgroundColor: "rgba(255, 255, 255, 0.6)",
        justifyContent: "center",
    },
    title: {
        marginBottom: spacing.lg,
    },
    box: {
        alignItems: "flex-start",
        width: 200,
        height:200,
    },
    avatarSection: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#BFE5A0",
        borderRadius: 12,
        padding: spacing.md,
        marginBottom: spacing.lg,
        width: "85%",
    },
    avatar: {
        width: 100,
        height: 100,
        marginRight: spacing.md,
    },
    stats: {
        flex: 1,
    },
    statusContainer: {
        width: "80%",
        marginBottom: spacing.lg,
    },
    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: spacing.sm,
        justifyContent: "space-between",
    },
    barOutline: {
        flex: 1,
        height: 14,
        borderWidth: 2,
        borderColor: "#000",
        backgroundColor: "#fff",
        marginRight: spacing.sm,
    },
    barFill: {
        height: "100%",
        backgroundColor: "#c20b0bff",
    },
    inventoryTitle: {
        marginBottom: spacing.sm,
    },
    inventoryRow: {
        flexDirection: "row",
        justifyContent: "center",
        gap: spacing.md,
        marginBottom: spacing.lg,
    },
    item: {
        width: 50,
        height: 50,
    },
    createButton: {
        width: "80%",
        marginTop: spacing.md,
    },
});
