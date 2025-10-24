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
                <View style={styles.avatarAndTitleContainer}>
                    <View style={styles.avatarSection}>
                        <Image
                            source={require("@/assets/images/Dragon.png")}
                            style={styles.avatar}
                            resizeMode="contain"
                        />
                    </View>
                    <View style={styles.stats}>
                        <Typography size={30}>
                            Dean the Dragon
                        </Typography>
                        <Typography size={15} variant="body" bold color={colors.textDark}>
                            ❤️ 100%
                        </Typography>
                    </View>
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
        </ImageBackground >
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
    },
    container: {
        alignItems: "center",
        paddingVertical: spacing.xl,
        //backgroundColor: "rgba(255, 255, 255, 0.6)",
        justifyContent: "center",
    },
    title: {
        marginBottom: spacing.lg,
    },
    box: {
        alignItems: "flex-start",
        width: 200,
        height: 200,
    },
    avatarSection: {
        alignItems: "center",
        backgroundColor: colors.lightGreenBackground,
        borderRadius: 20,
        padding: spacing.lg,
        
    
    },
    avatar: {
        width: 150,
        height: 150,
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
        backgroundColor: "#0b97c2ff",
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
    avatarAndTitleContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
    },
});
