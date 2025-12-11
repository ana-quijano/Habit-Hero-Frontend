import { Typography } from "@/components/Typography";
import { useUser } from "@/context/UserContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import React, { useEffect, useState } from "react";
import {
    FlatList,
    ImageBackground,
    StyleSheet,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";

type LeaderboardUser = {
    username: string;
    totalPoints: number;
};

export default function LeaderboardPage() {
    const { userId } = useUser();
    const [users, setUsers] = useState<LeaderboardUser[]>([]);

    useEffect(() => {
        const loadLeaderboard = async () => {
            try {
                const res = await fetch(`${baseUrl}/api/leaderboard/getTopUsers`);
                if (res.ok) {
                    const data = await res.json();
                    setUsers(data);
                } else {
                    console.warn("Failed to load leaderboard");
                }
            } catch (err) {
                console.error(err);
            }
        };

        loadLeaderboard();
    }, []);

    const renderUser = ({ item, index }: { item: LeaderboardUser; index: number }) => (
        <View style={styles.row}>
            <Typography size={20} bold>
                {index + 1}.
            </Typography>

            <Typography size={20} bold style={{ flex: 1, marginLeft: spacing.sm }}>
                {item.username}
            </Typography>

            <Typography size={20} bold>
                {item.totalPoints}
            </Typography>
        </View>
    );

    return (
        <ImageBackground
            source={require("@/assets/images/background.png")}
            style={styles.background}
            resizeMode="cover"
        >
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <View style={styles.container}>
                    <Typography  bold style={styles.title}>
                        LEADERBOARD
                    </Typography>

                    <FlatList
                        data={users}
                        renderItem={renderUser}
                        keyExtractor={(_, index) => index.toString()}
                        style={{ width: "90%" }}
                        contentContainerStyle={{ paddingBottom: spacing.lg }}
                    />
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
        paddingTop: spacing.lg, // same as ShopPage container
    },
    title: {
        fontSize: 35,
        marginVertical: spacing.md,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: "#000",
        borderRadius: 10,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        marginBottom: spacing.sm,
    },
});
