import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useUser } from "@/context/UserContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    ImageBackground,
    Modal,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


//const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
const baseUrl = "http://192.168.4.69:7098";

type Quest = {
    intQuestId: number;
    strQuestName: string;
    decPointsPot: number;
};

export default function QuestsPage() {
    // Passing userId through UserContext
    const { userId, username } = useUser();
    const numericUserId = userId ?? 0;
    const [loading, setLoading] = useState(true);
    const [quests, setQuests] = useState<Quest[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newPoints, setNewPoints] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);

    // Fetch Quests
    const fetchQuests = async () =>
    {
        try
        {
            setLoading(true);
            console.log("numericUserId:", numericUserId);
            const response = await fetch(`${baseUrl}/api/quests/${numericUserId}`, { method: "GET" });
            if (!response.ok)
            {
                throw new Error("Failed to fetch quests!!!");
            }

            const data = await response.json();
            const questList: Quest[] = Array.isArray(data.quests) ? data.quests : [];
            setQuests(questList);
        }
        catch (error: any) 
        {
            Alert.alert("Error", error.message);
            setQuests([]);
        } 
        finally 
        {
            setLoading(false);
        }
    };

    useEffect(() => {
            fetchQuests();
        }, []);

    // Create new quest
    const handleCreateQuest = async () => {
            if (!newTitle || !newPoints) {
            alert("Please enter both a quest title and points pot.");
            return;
        }

        const pointsValue = Number(newPoints);
        if (isNaN(pointsValue) || pointsValue < 0) {
            alert("Points Pot must be a number greater than or equal to 0.");
            return;
        }

        try {
            const response = await fetch(`${baseUrl}/api/quests/createquest`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    strQuestName: newTitle,
                    decPointsPot: pointsValue,
                    intUserId: userId,
                }),
            });

            if (!response.ok) {
                const msg = await response.text();
                throw new Error(msg || "Failed to create quest.");
            }

            // Reset UI
            setNewTitle("");
            setNewPoints("");
            setShowCreateModal(false);

            // Refresh user's quests list if needed
            await fetchQuests(); // call your existing function if you have one

        } catch (err: any) {
            alert(err.message);
        }
    };

    const renderQuest = ({ item }: { item: Quest }) => (
        <View style={styles.habitItem}>
        <View style={styles.habitRow}>
            <TouchableOpacity onPress={() => setSelectedQuest(item)}>

                <Typography variant="subheader" >
                    {item.strQuestName}
                </Typography>

                <Typography variant="smallertext" color="#666">
                    {item.decPointsPot}
                </Typography>
            </TouchableOpacity>
        </View>
        </View>
    );

    return (
        <ImageBackground
            source={require("@/assets/images/background4.png")}
            style={styles.background}
            resizeMode="cover"
        >
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.container}>
                    <Typography variant="header" bold style={[styles.header, { paddingTop: 20 }]}>
                        QUESTS
                    </Typography>

                    <Button
                        label="Create New Quest"
                        onPress={() => setShowCreateModal(true)}
                        style={styles.createButton}
                    />

                    <FlatList
                        data={quests}
                        keyExtractor={(it) => String(it.intQuestId)}
                        renderItem={renderQuest}
                        contentContainerStyle={styles.listContainer}
                        ListEmptyComponent={
                            <Typography style={{ textAlign: "center", marginTop: spacing.lg }}>
                                No quests yet! Start one to grow together 🌾
                            </Typography>
                        }
                    />

                    {/* Create Quest Modal */}
                    <Modal
                        transparent
                        animationType="fade"
                        visible={showCreateModal}
                        onRequestClose={() => setShowCreateModal(false)}
                    >
                        <View style={styles.modalOverlay}>
                            <View style={styles.modalBox}>
                                <Typography size={22} bold>
                                    Create a New Quest
                                </Typography>

                                {/* Quest Title */}
                                <TextInput
                                    placeholder="Quest title"
                                    value={newTitle}
                                    onChangeText={setNewTitle}
                                    style={styles.input}
                                />

                                {/* Points Pot */}
                                <TextInput
                                    placeholder="Points Pot (e.g., 100)"
                                    value={newPoints}
                                    onChangeText={setNewPoints}
                                    keyboardType="numeric"
                                    style={[styles.input, { marginTop: spacing.sm }]}
                                />

                                <Button label="Create" onPress={handleCreateQuest} />

                                <TouchableOpacity
                                    style={{ marginTop: spacing.sm }}
                                    onPress={() => setShowCreateModal(false)}
                                >
                                    <Typography>Cancel</Typography>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </Modal>
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    background: { flex: 1 },
    container: {
        flex: 1,
        alignItems: "center",
        paddingTop: spacing.lg,
    },
    header: {
        fontSize: 28,
    },
    subtext: {
        marginBottom: spacing.md,
    },
    createButton: {
        width: "70%",
        backgroundColor: colors.primary,
        marginBottom: spacing.md,
    },
    listContainer: {
        width: "90%",
        paddingBottom: spacing.lg,
    },
    questBox: {
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: "#000",
        borderRadius: 10,
        padding: spacing.md,
        marginBottom: spacing.sm,
    },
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
        width: "85%",
        alignItems: "center",
    },
    input: {
        width: "100%",
        borderWidth: 2,
        borderColor: "#000",
        borderRadius: 8,
        backgroundColor: "#fff",
        padding: spacing.sm,
        marginTop: spacing.sm,
    },
    photoPreview: {
        width: 200,
        height: 200,
        borderRadius: 12,
        marginTop: spacing.md,
        borderWidth: 2,
        borderColor: "#000",
    },
    habitItem: {
        backgroundColor: colors.background,
        borderRadius: 12,
        padding: 15,
        marginVertical: 8,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    habitRow: {
        flexDirection: "row",
        alignItems: "center",
    },
});
