import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { colors } from "@/theme/colors";
import Checkbox from 'expo-checkbox';
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    FlatList,
    ImageBackground,
    Modal,
    RefreshControl,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

//const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
const baseUrl = "http://192.168.4.69:7098";

interface Habit {
    intHabitId: number;
    intHabitOccurrenceId?: number;
    strHabit: string;
    strDescription: string;
    dtmDate: string;
    strStatus: string;
}

interface AIHabitSuggestion {
    strHabit: string;
    strDescription: string;
}

export default function HabitsPage() 
{
    const [habits, setHabits] = useState<Habit[]>([]);
    const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [addModalVisible, setAddModalVisible] = useState(false);
    const [addAIModalVisible, setAddAIModalVisible] = useState(false);
    const [editing, setEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [newHabitName, setNewHabitName] = useState("");
    const [newHabitDescription, setNewHabitDescription] = useState("");
    const [goalName, setGoalName] = useState("");
    const [aiHabits, setAiHabits] = useState<AIHabitSuggestion[]>([]);
    const [showAiResults, setShowAiResults] = useState(false);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { userId } = useLocalSearchParams<{ userId: string }>();
    const numericUserId = parseInt(userId || "0", 10);
    const [completed, setCompleted] = useState<number[]>([]);   
    const [points, setPoints] = useState<number>(0);            
    const [showCongrats, setShowCongrats] = useState(false);
    const fadeAnimation = React.useRef(new Animated.Value(0)).current;

    const fetchHabits = async () => 
    {
        try 
        {
            setLoading(true);
            
            const response = await fetch(`${baseUrl}/api/menu/${numericUserId}`, { method: "GET" });
            
            if (!response.ok) throw new Error("Failed to fetch habits");
            
            const data = await response.json();
            const list: Habit[] = Array.isArray(data.habits) ? data.habits : [];
            
            setHabits(list);

            // Marks done habits as checked and disabled
            const doneIds = list
                .filter(h => h.strStatus?.toLowerCase() === "done")
                .map(h => h.intHabitId);
                setCompleted(doneIds);

            // Populate points
            if (typeof data.points === "number") 
            {
                setPoints(data.points);
            }
        } 
        catch (error: any) 
        {
            Alert.alert("Error", error.message);
            setHabits([]);
            setCompleted([]);
            setPoints(0);
        } 
        finally 
        {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHabits();
    }, []);

    // ------------------------ MARK HABIT COMPLETE ------------------------
    const handleToggleHabit = async (habit: Habit) => 
    {
        const occId = habit.intHabitOccurrenceId;
        if (!occId) 
        {
            Alert.alert("Error", "Missing occurrence id for this habit. Try refreshing.");
            return;
        }

        const currentlyChecked = completed.includes(habit.intHabitId);
        const nextChecked = !currentlyChecked;
        const nextStatusId: 1 | 2 = nextChecked ? 2 : 1;

        // Optional optimistic UI (points will be corrected by server response)
        const prevCompleted = completed;
        const prevPoints = points;
        setCompleted(nextChecked ? [...completed, habit.intHabitId] : completed.filter(id => id !== habit.intHabitId));
        if (nextChecked) setPoints(prevPoints + 10);

        try {
            setLoading(true);
            await markHabit(habit.intHabitId, occId, nextStatusId);
            if (nextStatusId === 2) {
                triggerCongrats(); // 🎉 show "GOOD JOB!" modal
            }
        } catch (e: any) {
            setCompleted(prevCompleted);
            setPoints(prevPoints);
            Alert.alert("Error", e.message ?? "Failed to update habit.");
        } finally {
            setLoading(false);
        }
    };

    // ------------------------ GENERATE AI HABIT IDEAS ------------------------
    const handleGenerateAIHabits = async () => {
        const goal = goalName.trim();

        if (!goal) {
            Alert.alert("Error", "Please enter a goal first.");
            return;
        }

        try {
            setLoading(true); // reuse your existing loading state if you like

            const response = await fetch(`${baseUrl}/api/habits/generateaihabits`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    strGoal: goal,    
                }),
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to generate AI habits.");
            }

            const data = await response.json(); // expecting { parsed_Goal, habits: [...] }

            const suggestions: AIHabitSuggestion[] = data.habits ?? [];
            setAiHabits(suggestions);
            setShowAiResults(true);       // 👉 hide input, show list
        } catch (error: any) {
            Alert.alert("Error", error.message ?? "Failed to generate AI habits in catch.");
            setShowAiResults(false);
        } finally {
            setLoading(false);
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

    const triggerCongrats = () => {
        setShowCongrats(true);
        Animated.timing(fadeAnimation, { toValue: 1, duration: 200, useNativeDriver: true }).start(() => {
            setTimeout(() => {
            Animated.timing(fadeAnimation, { toValue: 0, duration: 300, useNativeDriver: true })
                .start(() => setShowCongrats(false));
            }, 1500);
        });
    };

    // ------------------------ DELETE HABIT ------------------------
    const handleDeleteHabit = async () => {
        if (!selectedHabit) return;

        try 
        {
            setLoading(true);

            const res = await fetch(`${baseUrl}/api/habits/delete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                IntUserId: numericUserId,
                IntHabitId: selectedHabit.intHabitId,
            }),
            });

            if (!res.ok) {
            const message = await res.text();
            throw new Error(message || "Failed to delete habit");
            }

            const updatedHabits: Habit[] = await res.json();

            setHabits(updatedHabits); // or whatever your state setter is
            setModalVisible(false);
        } 
        catch (error: any) 
        {
            Alert.alert("Error", error.message ?? "Something went wrong deleting the habit.");
        } 
        finally 
        {
            setLoading(false);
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

    // ------------------------ ADD HABIT ------------------------
    const handleAddHabit = async () => 
    {
        const name = newHabitName.trim();
        const desc = (newHabitDescription ?? "").trim();
        if (!name) 
        {
            Alert.alert("Error", "Please enter a habit name");
            return;
        }
        try 
        {
            setLoading(true);

            const response = await fetch(`${baseUrl}/api/habits/add`, 
            {
                method: "POST",
                headers: 
                {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify
                ({
                    IntUserId: numericUserId,
                    StrHabit: name,
                    StrDescription: desc,
                }),
            });

            if (!response.ok) 
                {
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

    type MarkResponse = {
        habits: Habit[];
        points: number;
        };

        const markHabit = async (habitId: number, habitOccurrenceId: number, statusId: 1 | 2) => {
        const res = await fetch(`${baseUrl}/api/habits/updateoccurence`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
            IntUserId: numericUserId,
            IntHabitId: habitId,
            IntHabitOccurrenceId: habitOccurrenceId,
            IntStatusId: statusId,
            }),
        });

        if (!res.ok) {
            const message = await res.text();
            throw new Error(message || "Failed to update habit occurrence");
        }

        const payload: MarkResponse = await res.json();

        setHabits(payload.habits);
        setPoints(payload.points);

        const doneIds = payload.habits
            .filter(h => h.strStatus?.toLowerCase() === "done")
            .map(h => h.intHabitId);
        setCompleted(doneIds);
    };

    // ------------------------ RENDER LIST OF HABIT OCCURENCES ------------------------
    const renderItem = ({ item }: { item: Habit }) => {
        const isChecked = completed.includes(item.intHabitId);
        return (
            <View style={styles.habitItem}>
            <View style={styles.habitRow}>
                <Checkbox
                value={isChecked}
                disabled={isChecked}                       
                onValueChange={() => !isChecked && handleToggleHabit(item)} // guard click
                color={isChecked ? "#4CAF50" : undefined}
                />
                <TouchableOpacity style={{ flex: 1, marginLeft: 10 }} onPress={() => handleOpenHabit(item)}>
                <Typography variant="subheader" bold>{item.strHabit}</Typography>
                <Typography variant="bodysmall" color="#666">{item.strDescription}</Typography>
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

                                <Typography variant="body" color="#777" style={{ marginBottom: 16 }}>
                                    You don’t have any habits yet. Tap below to create your first one!
                                </Typography>
                                
                                <Button label="    Add My Habit    " onPress={() => setAddModalVisible(true)} />
                                <Button label="Add AI-Powered Habits" onPress={() => setAddAIModalVisible(true)} style={{ marginTop: 10 }} />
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
                        <Button label="    Add My Habit    " onPress={() => setAddModalVisible(true)} />
                        <Button label="Add AI-Powered Habits" onPress={() => setAddAIModalVisible(true)} style={{ marginTop: 10 }} />
                    </>
                )}

                {/* ----------------- View/Edit Habit Modal ----------------- */}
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

                {/* ----------------- Add Habit Modal ----------------- */}
                <Modal
                    visible={addModalVisible}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setAddModalVisible(false)}
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <Typography variant="header" bold >
                                Add New Habit
                            </Typography>
                            <TextInput
                                value={newHabitName}
                                onChangeText={setNewHabitName}
                                style={[styles.input, { marginTop: 20 }]} 
                                placeholder="Habit Name"
                            />
                            <TextInput
                                value={newHabitDescription}
                                onChangeText={setNewHabitDescription}
                                style={[styles.input, { height: 80 }]}
                                placeholder="Description (optional)"
                                multiline
                            />
                            <Button label="Add" onPress={handleAddHabit} style={{ marginTop: 5 }}/>
                            <Button label="Cancel" onPress={() => setAddModalVisible(false)} style={{ marginTop: 10 }} />
                        </View>
                    </View>
                </Modal>

                {/* ----------------- Add AI-Generated Habit Modal ----------------- */}
                <Modal
                    visible={addAIModalVisible}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setAddAIModalVisible(false)}
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <Typography variant="header" bold>
                                AI Habits
                            </Typography>
                            
                            {/* User Input */}
                            {!showAiResults && (
                                <>
                                    <TextInput
                                        value={goalName}
                                        onChangeText={setGoalName}
                                        style={styles.input}                                      
                                        placeholder="Enter your goal"
                                    />

                                    <Button
                                        label="Generate AI Habit Ideas"
                                        onPress={handleGenerateAIHabits}
                                    />

                                    <Button
                                        label="Cancel"
                                        onPress={() => setAddAIModalVisible(false)}
                                        style={{ marginTop: 10 }}
                                    />
                                </>
                            )}

                            {/* RESULTS VIEW */}
                            {showAiResults && (
                                <>
                                    <Typography variant="body" style={{ marginVertical: 8 }}>
                                        Here are your AI-generated habits to help you reach your goal. 
                                        To add them to your habit list, check the box and click add.
                                    </Typography>

                                    {aiHabits.map((habit, index) => (
                                        <View key={index} style={{ marginBottom: 20 }}>
                                            <Checkbox
                                                // value={isChecked}
                                                // disabled={isChecked}                       
                                                // onValueChange={() => !isChecked && handleToggleHabit(item)} // guard click
                                                // color={isChecked ? "#4CAF50" : undefined}
                                                />
                                            <Typography variant="subheader" bold>
                                                {habit.strHabit}
                                            </Typography>
                                            <Typography variant="bodysmall" color="#666">
                                                {habit.strDescription}
                                            </Typography>
                                        </View>
                                    ))}

                                    <Button
                                        label="Close"
                                        onPress={() => {
                                            setShowAiResults(false);
                                            setAddAIModalVisible(false);
                                            setGoalName("");
                                            setAiHabits([]);
                                        }}
                                        style={{ marginTop: 10 }}
                                    />
                                </>
                            )}
                        </View>
                    </View>
                </Modal>

                {/* ----------------- Good Job Modal ----------------- */}           
                <Modal visible={showCongrats} transparent animationType="none">
                    <View style={styles.congratsOverlay}>
                        <Animated.View style={[styles.congratsCard, { opacity: fadeAnimation }]}>
                            <Typography variant="header" bold color="#333" style={{ textAlign: "center" }}>
                                GOOD JOB! 👏🏼
                            </Typography>
                        </Animated.View>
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
    congratsOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "center",
    alignItems: "center",
    },
    congratsCard: {
    backgroundColor: "#FFEB3B",      // bright yellow
    paddingVertical: 18,
    paddingHorizontal: 26,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    minWidth: 220,
    },
});
