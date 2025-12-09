import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useUser } from "@/context/UserContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    ImageBackground,
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ITEM_ASSETS: Record<string, number> = {
    water: require("@/assets/crops/Water.png"),
    carrot: require("@/assets/crops/Carrot.png"),
    red_cabbage: require("@/assets/crops/Red_Cabbage.png"),
    strawberry: require("@/assets/crops/Strawberry.png"),
    pumpkin: require("@/assets/crops/Pumpkin.png"),
    potato: require("@/assets/crops/Potato.png"),
    tomato: require("@/assets/crops/Tomato.png"),
    corn: require("@/assets/crops/Corn.png"),
    melon: require("@/assets/crops/Melon.png"),
    kale: require("@/assets/crops/Kale.png"),
    rhubarb: require("@/assets/crops/Rhubarb.png"),
    grape: require("@/assets/crops/Grape.png"),
    hops: require("@/assets/crops/Hops.png"),
    eggplant: require("@/assets/crops/Eggplant.png"),

    //blueberry: require("@/assets/crops/Blueberry.png"),
    //cauliflower: require("@/assets/crops/Cauliflower.png"),
    //parsnip: require("@/assets/crops/Parsnip.png"),
    //beet: require("@/assets/crops/Beet.png"),
    //wheat: require("@/assets/crops/Wheat.png"),
    //garlic: require("@/assets/crops/Garlic.png"),
    //rice: require("@/assets/crops/Rice.png"),

};
const FALLBACK_ASSET = require("@/assets/crops/Tomato.png");

const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
// const baseUrl = "http://192.168.4.69:7098";

type ShopItem = {
    id: number | string;
    name: string;
    slug: string;
    price: number;
};

export default function ShopPage() {
    const { userId } = useUser();
    const numericUserId = userId ?? 0;
    const [items] = useState<ShopItem[]>([
        { id: 1, name: "Water", slug: "water", price: 1 },
        { id: 2, name: "Carrot", slug: "carrot", price: 10 },
        { id: 3, name: "Cabbage", slug: "red_cabbage", price: 15 },
        { id: 4, name: "Berry", slug: "strawberry", price: 20 },
        { id: 5, name: "Pumpkin", slug: "pumpkin", price: 25 },
        { id: 6, name: "Corn", slug: "corn", price: 12 },
        { id: 7, name: "Eggplant", slug: "eggplant", price: 14 },
        { id: 8, name: "Grape", slug: "grape", price: 16 },
        { id: 9, name: "Hops", slug: "hops", price: 5 },
        { id: 10, name: "Melon", slug: "melon", price: 8 },
        { id: 11, name: "Tomato", slug: "tomato", price: 2 },
        { id: 12, name: "Kale", slug: "kale", price: 9 },
        { id: 13, name: "Rhubarb", slug: "rhubarb", price: 12 },

    ]);

    const [quantities, setQuantities] = useState<Record<string, number>>({});
    const [points, setPoints] = useState(120);
    const [showConfirm, setShowConfirm] = useState(false);
    useEffect(() => {
        const loadPoints = async () => {
            try {
                const testurl = `${baseUrl}/api/shop/getpoints/${numericUserId}`
                console.log(testurl)
                const res = await fetch(
                    testurl,
                    {
                        method: "GET",
                    }
                )
                if (res.ok) {
                    const data = await res.json();
                    setPoints(data.points);
                } else {
                    console.warn("Failed to load points");
                }
            } catch (err) {
                console.error("Error loading points:", err);
                console.error(err);
            }
        };

        loadPoints();
    }, [numericUserId]);

    const totalCost = Object.entries(quantities).reduce((sum, [id, qty]) => {
        const item = items.find((i) => String(i.id) === id);
        return item ? sum + qty * item.price : sum;
    }, 0);

    const handleAdd = (item: ShopItem) => {
        setQuantities((prev) => ({
            ...prev,
            [item.id]: (prev[item.id] || 0) + 1,
        }));
    };

    const handleRemove = (item: ShopItem) => {
        setQuantities((prev) => {
            const newQty = (prev[item.id] || 0) - 1;
            if (newQty <= 0) {
                const copy = { ...prev };
                delete copy[item.id];
                return copy;
            }
            return { ...prev, [item.id]: newQty };
        });
    };

    const handlePurchase = async () => {
        if (totalCost > points) {
            Alert.alert("Not enough points!", "Earn more points to buy these items.");
            return;
        }
        if (Object.keys(quantities).length === 0) {
            Alert.alert("Nothing selected", "Add an item before purchasing.");
            return;
        }

        // Show confirmation modal
        setShowConfirm(true);
    };

    const confirmPurchase = async () => {
        setShowConfirm(false);
        try {
            const payload = {
                userId: numericUserId,
                items: Object.entries(quantities).map(([id, qty]) => ({
                    id: Number(id),
                    quantity: qty,
                })),
            };

            const res = await fetch(`${baseUrl}/api/shop/purchase`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                const data = await res.json();
                setPoints(data.points);
                setQuantities({});
                Alert.alert("Purchase complete!", "Your items have been added to inventory.");
                router.replace("/(tabs)/avatar");
            } else {
                Alert.alert("Error", "Purchase failed. Try again later.");
            }
        } catch (err) {
            console.error(err);
            Alert.alert("Error", "Unable to connect to the server.");
        }
    };

    const renderItem = ({ item }: { item: ShopItem }) => {
        const src = ITEM_ASSETS[item.slug] ?? FALLBACK_ASSET;
        const qty = quantities[item.id] || 0;

        return (
            <View style={styles.itemRow}>
                <View style={styles.itemLeft}>
                    <Image source={src} style={styles.itemImage} />
                    <Typography size={18} bold>
                        {item.name.toUpperCase()}
                    </Typography>
                </View>
                <View style={styles.itemRight}>
                    <Typography size={18} bold>
                        {item.price}
                    </Typography>
                    <View style={styles.qtyControls}>
                        <TouchableOpacity
                            onPress={() => handleRemove(item)}
                            style={[styles.qtyButton, qty === 0 && { opacity: 0.5 }]}
                            disabled={qty === 0}
                        >
                            <Typography size={18} bold>
                                -
                            </Typography>
                        </TouchableOpacity>

                        <Typography size={18} bold>
                            {qty}
                        </Typography>

                        <TouchableOpacity
                            onPress={() => handleAdd(item)}
                            style={styles.qtyButton}
                        >
                            <Typography size={18} bold>
                                +
                            </Typography>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <ImageBackground
            source={require("@/assets/images/background.png")}
            style={styles.background}
            resizeMode="cover"
        >
            <SafeAreaView style={{ flex: 1 }}>
                <View style={styles.container}>
                    <Typography variant="subheader" bold style={styles.shopTitle}>
                        SHOP
                    </Typography>
                    <Typography variant="body" bold style={styles.pointsText}>
                        POINTS: {points}
                    </Typography>

                    <FlatList
                        data={items}
                        keyExtractor={(it) => String(it.id)}
                        renderItem={renderItem}
                        contentContainerStyle={styles.listContainer}
                    />

                    <View style={styles.totalContainer}>
                        <Typography size={22} bold>
                            TOTAL
                        </Typography>
                        <Typography size={22} bold>
                            {totalCost}p
                        </Typography>
                    </View>

                    <Button
                        label="PURCHASE"
                        onPress={handlePurchase}
                        style={styles.purchaseButton}
                    />

                    {/* Confirmation Modal */}
                    <Modal
                        transparent
                        animationType="fade"
                        visible={showConfirm}
                        onRequestClose={() => setShowConfirm(false)}
                    >
                        <View style={styles.modalOverlay}>
                            <View style={styles.modalBox}>
                                <Typography size={22} bold>
                                    Confirm Purchase?
                                </Typography>
                                <Typography size={16} style={{ marginVertical: spacing.sm }}>
                                    Total: {totalCost}$ | Remaining: {points - totalCost} points
                                </Typography>

                                <View style={styles.modalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalButton, { backgroundColor: "#B5F2A0" }]}
                                        onPress={confirmPurchase}
                                    >
                                        <Typography bold>YES</Typography>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalButton, { backgroundColor: "#F6C3A1" }]}
                                        onPress={() => setShowConfirm(false)}
                                    >
                                        <Typography bold>NO</Typography>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </Modal>
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: { flex: 1 },
    container: {
        flex: 1,
        alignItems: "center",
        paddingTop: spacing.lg,
    },
    shopTitle: {
        fontSize: 35,
        marginBottom: spacing.sm,
    },
    pointsText: {
        marginBottom: spacing.md,
    },
    listContainer: {
        width: "90%",
        paddingBottom: spacing.lg,
    },
    itemRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: "#000",
        borderRadius: 10,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        marginBottom: spacing.sm,
    },
    itemLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
    },
    itemRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
    },
    itemImage: {
        width: 36,
        height: 36,
    },
    qtyControls: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs,
    },
    qtyButton: {
        backgroundColor: "#E3F3D9",
        borderWidth: 2,
        borderColor: "#000",
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    totalContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "80%",
        borderTopWidth: 2,
        borderColor: "#000",
        paddingTop: spacing.sm,
        marginTop: spacing.md,
    },
    purchaseButton: {
        width: "70%",
        marginTop: spacing.md,
        backgroundColor: colors.primary,
    },

    // Modal styles
    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    modalBox: {
        backgroundColor: colors.primary,
        borderWidth: 3,
        borderColor: "#000",
        borderRadius: 15,
        padding: spacing.lg,
        alignItems: "center",
        width: "80%",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 10,
    },
    modalButtons: {
        flexDirection: "row",
        gap: spacing.md,
        marginTop: spacing.md,
    },
    modalButton: {
        borderWidth: 2,
        borderColor: "#000",
        borderRadius: 10,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
    },
});
