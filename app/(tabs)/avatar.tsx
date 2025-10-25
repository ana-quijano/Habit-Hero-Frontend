import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Alert,
    Animated,
    FlatList,
    Image,
    ImageBackground,
    PanResponder,
    RefreshControl,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ───────────────────────────────────────────────────────────────────────────────
// 1) Local asset manifest: map backend item "slug" -> local image require()
//    Keep keys in snake/kebab/camel consistently with backend
// ───────────────────────────────────────────────────────────────────────────────
const ITEM_ASSETS: Record<string, number> = {
    tomato: require("@/assets/crops/Tomato.png"),
    red_cabbage: require("@/assets/crops/Red_Cabbage.png"),
    corn: require("@/assets/crops/Corn.png"),
    strawberry: require("@/assets/crops/Strawberry.png"),
    potato: require("@/assets/crops/Potato.png"),
    // add more here as your content grows…
};

// Optional fallback image if backend returns an unknown slug
const FALLBACK_ASSET = require("@/assets/crops/Tomato.png");

// Change this if you use env-config; kept explicit for clarity
const baseUrl =
    "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";

type InventoryItem = {
    id: number | string;
    name: string;
    slug: string; // must match keys in ITEM_ASSETS
    // quantity?: number; // if you add stacking later
};

const MAX_SLOTS = 5;

export default function AvatarPage() {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    // Avatar bounce & hover highlight
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;

    // Avatar layout (used as a drop target bounds)
    const avatarBoxRef = useRef<View | null>(null);
    const [avatarLayout, setAvatarLayout] = useState({
        x: 0,
        y: 0,
        w: 0,
        h: 0,
    });

    useEffect(() => {
        loadInventory();
    }, []);

    const loadInventory = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${baseUrl}/api/avatar/getInventory`);
            // Expecting: { items: [{ id, name, slug }, ...] }
            const data = await res.json();
            setInventory(Array.isArray(data?.items) ? data.items : []);
        } catch (err) {
            console.error(err);
            Alert.alert("Error", "Failed to load inventory.");
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadInventory();
        setRefreshing(false);
    };

    // Helper: does a screen (x,y) fall within the avatar box?
    const isOverAvatar = (pageX: number, pageY: number) => {
        const { x, y, w, h } = avatarLayout;
        return pageX >= x && pageX <= x + w && pageY >= y && pageY <= y + h;
    };

    const animateEat = () => {
        Animated.sequence([
            Animated.timing(scaleAnim, {
                toValue: 1.1,
                duration: 140,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 140,
                useNativeDriver: true,
            }),
        ]).start();
    };

    // Build a PanResponder per item so you can drag from anywhere in its box
    const useItemDrag = (item: InventoryItem) =>
        useMemo(
            () =>
                PanResponder.create({
                    onStartShouldSetPanResponder: () => true,
                    onPanResponderGrant: () => {
                        Animated.timing(glowAnim, {
                            toValue: 1,
                            duration: 120,
                            useNativeDriver: true,
                        }).start();
                        // Optional small haptic
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
                    },
                    onPanResponderMove: (_, gesture) => {
                        // If finger is over avatar, increase glow a bit
                        const over = isOverAvatar(gesture.moveX, gesture.moveY);
                        Animated.timing(glowAnim, {
                            toValue: over ? 1 : 0.6,
                            duration: 100,
                            useNativeDriver: true,
                        }).start();
                    },
                    onPanResponderRelease: (_, gesture) => {
                        Animated.timing(glowAnim, {
                            toValue: 0,
                            duration: 120,
                            useNativeDriver: true,
                        }).start();

                        const droppedOnAvatar = isOverAvatar(gesture.moveX, gesture.moveY);
                        if (droppedOnAvatar) {
                            // optimistic remove
                            setInventory((prev) => prev.filter((i) => i.id !== item.id));
                            animateEat();
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                                () => { }
                            );

                            // TODO: optional backend call for consumption
                            // fetch(`${baseUrl}/api/avatar/feed/${item.id}`, { method: 'POST' })
                            //   .catch(() => setInventory(prev => [...prev, item])); // rollback on error
                        }
                    },
                }),
            [avatarLayout]
        );

    const renderItem = ({ item }: { item: InventoryItem }) => {
        const pan = useItemDrag(item);
        const src = ITEM_ASSETS[item.slug] ?? FALLBACK_ASSET;
        return (
            <Animated.View
                style={styles.itemWrap}
                {...pan.panHandlers}
                // accessibility
                accessibilityRole="button"
                accessibilityLabel={`Inventory item ${item.name}. Long press and drag to feed.`}
            >
                <Image source={src} style={styles.item} />
            </Animated.View>
        );
    };

    // Fill to MAX_SLOTS with "+" placeholders
    const placeholders = Math.max(0, MAX_SLOTS - inventory.length);

    return (
        <ImageBackground
            source={require("@/assets/images/background2.png")}
            style={styles.background}
            resizeMode="cover"
        >
            <SafeAreaView style={{ flex: 1 }}>

                <View style={styles.container}>
                    {/* Avatar + Title row */}
                    <View style={styles.avatarAndTitleContainer}>
                        <Animated.View
                            ref={avatarBoxRef}
                            onLayout={(e) => {
                                const { x, y, width, height } = e.nativeEvent.layout;
                                // Convert to screen coords by measuring relative to window if needed
                                avatarBoxRef.current?.measure((_x, _y, w, h, pageX, pageY) => {
                                    setAvatarLayout({ x: pageX, y: pageY, w, h });
                                });
                            }}
                            style={[
                                styles.avatarBox,
                                {
                                    transform: [{ scale: scaleAnim }],
                                    // subtle glow when dragging over
                                    shadowOpacity: glowAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0.15, 0.45],
                                    }) as unknown as number,
                                },
                            ]}
                        >
                            <Image
                                source={require("@/assets/images/Dragon.png")}
                                style={styles.avatar}
                                resizeMode="contain"
                            />
                        </Animated.View>

                        <View style={styles.titleContainer}>
                            <Typography size={28} bold>
                                Dean the Dragon
                            </Typography>
                            <Typography size={16} bold color={colors.textDark}>
                                ❤️ 100%
                            </Typography>
                        </View>
                    </View>

                    {/* Status Bars (unchanged structure) */}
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
                                <View
                                    style={[styles.barFill, { width: "75%", backgroundColor: "#45af41ff" }]}
                                />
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

                    <FlatList
                        data={inventory}
                        keyExtractor={(it) => String(it.id)}
                        renderItem={renderItem}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.inventoryRow}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }
                        ListEmptyComponent={
                            !loading ? (
                                <View style={styles.emptyState}>
                                    <Typography variant="body">
                                        Your bag is empty. Tap a + to visit the shop.
                                    </Typography>
                                </View>
                            ) : null
                        }
                    />

                    {/* Plus placeholders up to 5 total slots */}
                    <View style={styles.plusRow}>
                        {Array.from({ length: placeholders }).map((_, i) => (
                            <TouchableOpacity
                                key={`empty-${i}`}
                                style={styles.emptyItem}
                                onPress={() => router.replace("/(tabs)/shop")}
                            >
                                <Typography size={24} bold>
                                    +
                                </Typography>
                            </TouchableOpacity>

                        ))}
                    </View>

                    {/* Create Button (kept from your page) */}
                    <Button
                        label="Create New"
                        onPress={() => console.log("Create New Avatar")}
                        style={styles.createButton}
                    />
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: { flex: 1 },
    container: {
        alignItems: "center",
        paddingVertical: spacing.lg,
    },
    avatarAndTitleContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.lg,
    },
    avatarBox: {
        backgroundColor: colors.lightGreenBackground, // your theme green box :contentReference[oaicite:3]{index=3}
        borderRadius: 20,
        padding: spacing.md,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 10,
        shadowOpacity: 0.15,
        elevation: 6,
    },
    avatar: {
        width: 140,
        height: 140,
    },
    titleContainer: {
        marginLeft: spacing.lg,
        maxWidth: "55%",
    },
    statusContainer: {
        width: "85%",
        marginVertical: spacing.md,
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
        alignSelf: "flex-start",
        marginLeft: spacing.xl,
        marginTop: spacing.md,
        marginBottom: spacing.xs,
    },
    inventoryRow: {
        paddingHorizontal: spacing.xl,
        gap: spacing.md,
        minHeight: 70,
    },
    itemWrap: {
        width: 56,
        height: 56,
        borderWidth: 2,
        borderColor: "#000",
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 8,
        marginRight: spacing.md,
    },
    item: {
        width: 50,
        height: 50,
    },
    plusRow: {
        flexDirection: "row",
        gap: spacing.md,
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
    },
    emptyItem: {
        width: 56,
        height: 56,
        borderWidth: 2,
        borderColor: "#000",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#E5F6E5",
        borderRadius: 8,
    },
    emptyState: {
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
    },
    createButton: {
        width: "80%",
    },
});
