import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { colors } from "@/theme/colors";
import { useLocalSearchParams } from "expo-router";
//import Checkbox from "expo-checkbox";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    ImageBackground,
    Modal,
    RefreshControl,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
// const baseUrl = "http://192.168.4.69:7098";
interface Habit {
    intHabitId: number;
    strHabit: string;
    strDescription: string;
    dtmDate: string;
    strStatus: string;
}

export default function HabitsPage() {
    const [habits, setHabits] = useState<Habit[]>([]);
    const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [addModalVisible, setAddModalVisible] = useState(false);
    const [editing, setEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [newHabitName, setNewHabitName] = useState("");
    const [newHabitDescription, setNewHabitDescription] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { userId } = useLocalSearchParams<{ userId: string }>();

    const numericUserId = parseInt(userId || "0", 10);
    const [completed, setCompleted] = useState<number[]>([]); // ✅ track completed habits
    const [points, setPoints] = useState<number>(0); // ✅ user points

    const fetchHabits = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${baseUrl}/api/menu/${numericUserId}`, {
                method: "GET",
            });
            if (!response.ok) throw new Error("Failed to fetch habits");
            const data = await response.json();
            if (data && Array.isArray(data.habits)) setHabits(data.habits);
            else setHabits([]);
        } catch (error: any) {
            Alert.alert("Error", error.message);
            setHabits([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHabits();
    }, []);

    const handleCheckHabit = (habitId: number) => {
        if (completed.includes(habitId)) {
            // uncheck
            setCompleted((prev) => prev.filter((id) => id !== habitId));
            setPoints((prev) => Math.max(prev - 10, 0)); // remove 10 points
        } else {
            // check
            setCompleted((prev) => [...prev, habitId]);
            setPoints((prev) => prev + 10); // add 10 points
        }
    };

    const handleOpenHabit = (habit: Habit) => {
        setSelectedHabit(habit);
        setEditName(habit.strHabit);
        setEditDescription(habit.strDescription);
        setModalVisible(true);
        setEditing(false);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchHabits();
        setRefreshing(false);
    };

    const handleDeleteHabit = async () => {
        if (!selectedHabit) return;
        try {
            await fetch(`${baseUrl}/api/habits/delete/${selectedHabit.intHabitId}`, {
                method: "DELETE",
            });
            setModalVisible(false);
            fetchHabits();
        } catch (error: any) {
            Alert.alert("Error", error.message);
        }
    };

    const handleSaveEdit = async () => {
        if (!selectedHabit) return;
        try {
            await fetch(`${baseUrl}/api/habits/update/${selectedHabit.intHabitId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    strHabit: editName,
                    strDescription: editDescription,
                }),
            });
            setModalVisible(false);
            fetchHabits();
        } catch (error: any) {
            Alert.alert("Error", error.message);
        }
    };

    const handleAddHabit = async () => {
        const name = newHabitName.trim();
        const desc = (newHabitDescription ?? "").trim();
        if (!name) {
            Alert.alert("Error", "Please enter a habit name");
            return;
        }
        try {
            setLoading(true);

            const response = await fetch(`${baseUrl}/api/habits/add`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    IntUserId: numericUserId,
                    StrHabit: name,
                    StrDescription: desc,
                }),
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to create habit");
                }

            const todaysOccurrences: Habit[] = await response.json(); // POST returns today's occurrences
            setHabits(todaysOccurrences);
            setAddModalVisible(false);             
            setNewHabitName("");
            setNewHabitDescription("");
            Alert.alert("Success", "Habit created successfully!");
        } catch (error: any) {
            Alert.alert("Error", error.message ?? "Unknown error");
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }: { item: Habit }) => {
        const isChecked = completed.includes(item.intHabitId);
        return (
            <View style={styles.habitItem}>
                <View style={styles.habitRow}>
                    {/* <Checkbox
                        value={isChecked}
                        onValueChange={() => handleCheckHabit(item.intHabitId)}
                        color={isChecked ? "#4CAF50" : undefined}
                    /> */}
                    <TouchableOpacity
                        style={{ flex: 1, marginLeft: 10 }}
                        onPress={() => handleOpenHabit(item)}
                    >
                        <Typography variant="subheader" bold>
                            {item.strHabit}
                        </Typography>
                        <Typography variant="body" color="#666">
                            {item.strDescription}
                        </Typography>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <ImageBackground
            source={require("@/assets/images/background3.png")}
            style={styles.background}
            resizeMode="cover"
        >
            <View style={styles.container}>
                {/* Header with points */}
                <View style={styles.headerRow}>
                    <Typography variant="header" bold>
                        Your Habits
                    </Typography>
                    <View style={styles.pointsBox}>
                        <Typography variant="subheader" bold color="#fff">
                            ⭐ {points}
                        </Typography>
                    </View>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 40 }} />
                ) : habits.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Typography variant="body" color="#777">
                            You don’t have any habits yet.
                        </Typography>
                        <Typography variant="body" color="#777" style={{ marginBottom: 16 }}>
                            Tap below to create your first one!
                        </Typography>
                        <Button label="Add Habit" onPress={() => setAddModalVisible(true)} />
                    </View>
                ) : (
                    <>
                        <FlatList
                            data={habits}
                            renderItem={renderItem}
                            keyExtractor={(item) => item.intHabitId.toString()}
                            contentContainerStyle={styles.list}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }
                        />
                        <Button label="Add Habit" onPress={() => setAddModalVisible(true)} />
                    </>
                )}

                {/* Existing modals remain unchanged below */}
                {/* View/Edit Habit Modal */}
                <Modal
                    visible={modalVisible}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            {editing ? (
                                <>
                                    <TextInput
                                        value={editName}
                                        onChangeText={setEditName}
                                        style={styles.input}
                                        placeholder="Habit name"
                                    />
                                    <TextInput
                                        value={editDescription}
                                        onChangeText={setEditDescription}
                                        style={[styles.input, { height: 80 }]}
                                        placeholder="Description"
                                        multiline
                                    />
                                    <Button label="Save" onPress={handleSaveEdit} />
                                </>
                            ) : (
                                <>
                                    <Typography variant="header">{selectedHabit?.strHabit}</Typography>
                                    <Typography variant="body">{selectedHabit?.strDescription}</Typography>
                                    <View style={styles.modalButtons}>
                                        <View style={styles.modalButtonWrapper}>
                                            <Button label="Edit" onPress={() => setEditing(true)} />
                                        </View>
                                        <View style={styles.modalButtonWrapper}>
                                            <Button label="Delete" onPress={handleDeleteHabit} />
                                        </View>
                                        <View style={styles.modalButtonWrapper}>
                                            <Button label="Close" onPress={() => setModalVisible(false)} />
                                        </View>
                                    </View>
                                </>
                            )}
                        </View>
                    </View>
                </Modal>

                {/* Add Habit Modal */}
                <Modal
                    visible={addModalVisible}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setAddModalVisible(false)}
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <Typography variant="header" bold>
                                Add New Habit
                            </Typography>
                            <TextInput
                                value={newHabitName}
                                onChangeText={setNewHabitName}
                                style={styles.input}
                                placeholder="Habit name"
                            />
                            <TextInput
                                value={newHabitDescription}
                                onChangeText={setNewHabitDescription}
                                style={[styles.input, { height: 80 }]}
                                placeholder="Description (optional)"
                                multiline
                            />
                            <Button label="Add" onPress={handleAddHabit} />
                            <Button label="Cancel" onPress={() => setAddModalVisible(false)} />
                        </View>
                    </View>
                </Modal>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 40, paddingVertical: 70 },
    list: { paddingBottom: 30 },
    background: { flex: 1 },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    pointsBox: {
        backgroundColor: colors.secondary,
        borderRadius: 10,
        paddingVertical: 5,
        paddingHorizontal: 12,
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
    emptyContainer: {
        alignItems: "center",
        marginTop: 60,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContent: {
        backgroundColor: "#fff",
        padding: 20,
        borderRadius: 16,
        width: "85%",
    },
    input: {
        borderColor: "#ccc",
        borderWidth: 1,
        borderRadius: 10,
        padding: 10,
        marginVertical: 8,
    },
    modalButtons: {
        flexDirection: "column",
        alignItems: "stretch",
        marginTop: 12,
    },
    modalButtonWrapper: {
        width: "100%",
        marginVertical: 5,
    },
});
