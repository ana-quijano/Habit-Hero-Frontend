import { Typography } from "@/components/Typography";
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

const baseUrl =
    "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";

type Leader = {
    username: string;
    streak: number;
    avatar?: string; // optional future use
};

export default function LeaderboardPage() {
    const [leaders, setLeaders] = useState<Leader[]>([]);
    const [currentUser, setCurrentUser] = useState("Tanner"); // replace with real username when available

    useEffect(() => {
        // TODO: Replace this mock with actual API call:
        // fetch(`${baseUrl}/api/leaderboard/streak`)
        //   .then((res) => res.json())
        //   .then(setLeaders)
        //   .catch(console.error);

        // Mock data for now
        const mockLeaders: Leader[] = [
            { username: "FarmerJoe", streak: 45 },
            { username: "Tanner", streak: 41 },
            { username: "SunnySue", streak: 38 },
            { username: "NightOwl", streak: 30 },
            { username: "PixelPete", streak: 26 },
            { username: "CabbageKing", streak: 22 },
        ];
        setLeaders(mockLeaders.sort((a, b) => b.streak - a.streak));
    }, []);

    const getMedal = (index: number) => {
        switch (index) {
            case 0:
                return "🥇";
            case 1:
                return "🥈";
            case 2:
                return "🥉";
            default:
                return "";
        }
    };

    const renderItem = ({ item, index }: { item: Leader; index: number }) => {
        const isUser = item.username === currentUser;

        return (
            <View
                style={[
                    styles.row,
                    isUser && { backgroundColor: colors.lightGreenBackground, borderColor: colors.secondary },
                ]}
            >
                <Typography bold size={18}>
                    {getMedal(index)} {index + 1}.
                </Typography>

                <Typography
                    bold
                    size={18}
                    style={[styles.username, isUser && { color: "#2E5E12" }]}
                >
                    {item.username}
                </Typography>

                <Typography bold size={18}>
                    🔥 {item.streak} days
                </Typography>
            </View>
        );
    };

    return (
        <ImageBackground
            source={require("@/assets/images/background4.png")}
            style={styles.background}
            resizeMode="cover"
        >
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.container}>
                    <Typography variant="header" bold style={styles.title}>
                        LEADERBOARD
                    </Typography>

                    <Typography variant="body" style={styles.subtitle}>
                        Ranked by habit streak 🔥
                    </Typography>

                    <FlatList
                        data={leaders}
                        keyExtractor={(it, i) => `${it.username}-${i}`}
                        renderItem={renderItem}
                        contentContainerStyle={styles.listContainer}
                    />

                    <View style={styles.legendBox}>
                        <Typography bold>🏆 RANK REWARDS:</Typography>
                        <Typography>- 🥇 Golden Farmer: Top 1</Typography>
                        <Typography>- 🥈 Silver Sprout: Top 2</Typography>
                        <Typography>- 🥉 Bronze Bud: Top 3</Typography>
                    </View>
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    background: {
        flex: 1,
    },
    container: {
        flex: 1,
        alignItems: "center",
        paddingTop: spacing.lg,
    },
    title: {
        fontSize: 30,
        marginBottom: spacing.xs,
    },
    subtitle: {
        marginBottom: spacing.lg,
    },
    listContainer: {
        width: "90%",
        paddingBottom: spacing.lg,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: "#000",
        borderRadius: 12,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        marginBottom: spacing.sm,
    },
    username: {
        flex: 1,
        textAlign: "center",
    },
    legendBox: {
        width: "85%",
        backgroundColor: "#E3F3D9",
        borderWidth: 2,
        borderColor: "#000",
        borderRadius: 10,
        padding: spacing.md,
        marginTop: spacing.md,
    },
});
