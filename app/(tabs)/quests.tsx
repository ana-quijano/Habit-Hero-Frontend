import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
    FlatList,
    Image,
    ImageBackground,
    Modal,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Quest = {
    id: number;
    title: string;
    description: string;
    members: string[];
    photo?: string;
    completed: boolean;
};

export default function QuestsPage() {
    const [quests, setQuests] = useState<Quest[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);

    // Create new quest
    const handleCreateQuest = () => {
        if (!newTitle.trim()) return;
        const newQuest: Quest = {
            id: Date.now(),
            title: newTitle,
            description: newDescription,
            members: ["You", "Friend1", "Friend2"], // mock friends for now
            completed: false,
        };
        setQuests((prev) => [...prev, newQuest]);
        setShowCreateModal(false);
        setNewTitle("");
        setNewDescription("");
    };

    // Complete quest (with photo proof)
    const handleCompleteQuest = async (quest: Quest) => {
        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.7,
        });

        if (!result.canceled && result.assets.length > 0) {
            const updated = quests.map((q) =>
                q.id === quest.id ? { ...q, completed: true, photo: result.assets[0].uri } : q
            );
            setQuests(updated);
            setSelectedQuest(null);
        }
    };

    const renderQuest = ({ item }: { item: Quest }) => (
        <TouchableOpacity
            onPress={() => setSelectedQuest(item)}
            style={[
                styles.questBox,
                item.completed && { backgroundColor: "#C8F8B6" },
            ]}
        >
            <Typography bold size={18}>
                {item.title}
            </Typography>
            <Typography size={14} style={{ opacity: 0.8 }}>
                {item.members.length} members
            </Typography>
        </TouchableOpacity>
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
                    <Typography variant="body" style={styles.subtext}>
                        Join or create group habits with your friends 🌱
                    </Typography>

                    <Button
                        label="Create New Quest"
                        onPress={() => setShowCreateModal(true)}
                        style={styles.createButton}
                    />

                    <FlatList
                        data={quests}
                        keyExtractor={(it) => String(it.id)}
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
                                <TextInput
                                    placeholder="Quest title..."
                                    value={newTitle}
                                    onChangeText={setNewTitle}
                                    style={styles.input}
                                />
                                <TextInput
                                    placeholder="Description..."
                                    value={newDescription}
                                    onChangeText={setNewDescription}
                                    style={[styles.input, { height: 80 }]}
                                    multiline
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

                    {/* Quest Detail Modal */}
                    <Modal
                        transparent
                        animationType="fade"
                        visible={!!selectedQuest}
                        onRequestClose={() => setSelectedQuest(null)}
                    >
                        {selectedQuest && (
                            <View style={styles.modalOverlay}>
                                <View style={styles.modalBox}>
                                    <Typography size={22} bold>
                                        {selectedQuest.title}
                                    </Typography>
                                    <Typography>{selectedQuest.description}</Typography>
                                    <Typography style={{ marginVertical: spacing.sm }}>
                                        Members: {selectedQuest.members.join(", ")}
                                    </Typography>

                                    {selectedQuest.completed ? (
                                        <>
                                            <Typography bold>✅ Completed!</Typography>
                                            {selectedQuest.photo && (
                                                <Image
                                                    source={{ uri: selectedQuest.photo }}
                                                    style={styles.photoPreview}
                                                />
                                            )}
                                        </>
                                    ) : (
                                        <Button
                                            label="Mark Complete (Take Photo)"
                                            onPress={() => handleCompleteQuest(selectedQuest)}
                                            style={{ backgroundColor: "#B5F2A0" }}
                                        />
                                    )}

                                    <TouchableOpacity
                                        onPress={() => setSelectedQuest(null)}
                                        style={{ marginTop: spacing.sm }}
                                    >
                                        <Typography>Close</Typography>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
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
});
