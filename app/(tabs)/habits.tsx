import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useUser } from "@/context/UserContext";
import { colors } from "@/theme/colors";
import { sendHabitReminderNotification } from "@/utilities/notifications";
import Checkbox from 'expo-checkbox';
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    Easing,
    FlatList,
    ImageBackground,
    Modal,
    RefreshControl,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";



interface Habit 
{
    intHabitId: number;
    intHabitOccurrenceId?: number;
    strHabit: string;
    strDescription: string;
    dtmDate: string;
    strStatus: string;
}

interface AIHabitSuggestion 
{
    strHabit: string;
    strDescription: string;
}

const baseUrl =
    "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
// const baseUrl = "http://192.168.4.69:7098";

export default function HabitsPage() {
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
    const [selectedHabits, setSelectedHabits] = useState<boolean[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { userId, points, setPoints } = useUser();
    const numericUserId = userId ?? 0;
    const [completed, setCompleted] = useState<number[]>([]);
    const [showCongrats, setShowCongrats] = useState(false);
    const fadeAnimation = React.useRef(new Animated.Value(0)).current;
    const scaleAnimation = React.useRef(new Animated.Value(0.9)).current;
    const pointsScale = React.useRef(new Animated.Value(1)).current;

    const fetchHabits = async () => {
        try {
            setLoading(true);

            const Url = `${baseUrl}/api/menu/${numericUserId}`
            console.log(Url)
            const response = await fetch(Url, { method: "GET" });
            console.log("fetchHabits status:", response.status);
            if (!response.ok) {
            const text = await response.text();
            console.log("fetchHabits error body:", text);
            throw new Error(`Status ${response.status}: ${text || "Failed to fetch habits"}`);
        }

            const data = await response.json();
            const list: Habit[] = Array.isArray(data.habits) ? data.habits : [];

            setHabits(list);

            // Marks done habits as checked and disabled
            const doneIds = list
                .filter(h => h.strStatus?.toLowerCase() === "done")
                .map(h => h.intHabitId);
            setCompleted(doneIds);

            // Populate points
            if (typeof data.points === "number") {
                setPoints(data.points);
            }
        }
        catch (error: any) {
            Alert.alert("Error", error.message);
            setHabits([]);
            setCompleted([]);
            setPoints(0);
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!numericUserId) return;
        console.log("UserID:", numericUserId);
        fetchHabits();
    }, [numericUserId]);

    // ------------------------ MARK HABIT COMPLETE ------------------------
    const handleToggleHabit = async (habit: Habit) => {
        const occId = habit.intHabitOccurrenceId;
        if (!occId) {
            Alert.alert("Error", "Missing occurrence id for this habit. Try refreshing.");
            return;
        }

        const currentlyChecked = completed.includes(habit.intHabitId);
        const nextChecked = !currentlyChecked;
        const nextStatusId: 1 | 2 = nextChecked ? 2 : 1;

        const prevCompleted = completed;
        const prevPoints = points;

        setCompleted(
            nextChecked
                ? [...completed, habit.intHabitId]
                : completed.filter(id => id !== habit.intHabitId)
        );

        if (nextChecked) {
            setPoints(prevPoints + 10);
        }

        try {
            setLoading(true);
            await markHabit(habit.intHabitId, occId, nextStatusId);

            if (nextStatusId === 2) {
                // Show GOOD JOB modal immediately
                triggerCongrats();

                // Bump points AFTER the modal finishes (350 + 1500 + 300 ≈ 2150ms)
                setTimeout(() => {
                    bumpPoints();
                }, 2500);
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

    const toggleHabitSelected = (index: number) => {
        setSelectedHabits(prev => {
            const copy = [...prev];
            copy[index] = !copy[index];
            return copy;
        });
    };

    // ------------------------ ADD SELECTED AI HABITS ------------------------
    const handleAddSelectedAiHabits = async () => {
    // Filter selected AI habits
        const selected = aiHabits.filter((_, index) => selectedHabits[index]);

        if (selected.length === 0) {
            Alert.alert("No habits selected", "Please select at least one habit to add.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${baseUrl}/api/habits/addaihabits`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    IntUserId: numericUserId,
                    Habits: selected.map(h => ({
                        StrHabit: h.strHabit,
                        StrDescription: h.strDescription,
                    })),
                }),
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to add AI habits.");
            }

            // API returns today's habit occurence
            const updatedHabits: Habit[] = await response.json();

            // Update the habits list
            setHabits(updatedHabits);

            // Cleanup
            setShowAiResults(false);
            setAddAIModalVisible(false);
            setGoalName("");
            setAiHabits([]);
            setSelectedHabits([]);
        } catch (error: any) {
            Alert.alert("Error", error.message ?? "Failed to add AI habits.");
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

    // ------------------------ ANIMATE POINTS ------------------------
    const bumpPoints = () => {
        Animated.sequence([
            Animated.timing(pointsScale, {
                toValue: 3,      // how big it grows
                duration: 200,      // how fast it grows
                useNativeDriver: true,
            }),
            Animated.timing(pointsScale, {
                toValue: 1,         // back to normal
                duration: 200,
                useNativeDriver: true,
            }),
        ]).start();
    };

    // ------------------------ SHOW GOOD JOB STAR ------------------------
    const triggerCongrats = () => {
        setShowCongrats(true);

        fadeAnimation.setValue(0);
        scaleAnimation.setValue(0.9);

        Animated.parallel([
            Animated.timing(fadeAnimation, {
                toValue: 1,
                duration: 350,        // smoother fade-in
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnimation, {
                toValue: 1,
                duration: 600,        // soft zoom-in
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }),
        ]).start(() => {
            setTimeout(() => {

                Animated.parallel([
                    Animated.timing(fadeAnimation, {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                    Animated.timing(scaleAnimation, {
                        toValue: 0.95,
                        duration: 300,
                        easing: Easing.in(Easing.ease),
                        useNativeDriver: true,
                    }),
                ]).start(() => {
                    setShowCongrats(false);
                });
                Animated.timing(fadeAnimation, { toValue: 0, duration: 300, useNativeDriver: true })
                    .start(() => setShowCongrats(false)); 
            }, 1500);
        });
    };
    
    // ------------------------ DELETE HABIT ------------------------
    const handleDeleteHabit = async () => {
        if (!selectedHabit) return;

        try {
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
        catch (error: any) {
            Alert.alert("Error", error.message ?? "Something went wrong deleting the habit.");
        }
        finally {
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
    const handleAddHabit = async () => {
        const name = newHabitName.trim();
        const desc = (newHabitDescription ?? "").trim();
        if (!name) {
            Alert.alert("Error", "Please enter a habit name");
            return;
        }
        try {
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
                <Typography variant="smallertext" color="#666">{item.strDescription}</Typography>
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
                {/* ----------------- Points Box and Header ----------------- */}
                <View style={[styles.headerRow, { justifyContent: "space-between", alignItems: "center" }]}>
                    <TouchableOpacity
                        onPress={sendHabitReminderNotification}
                        style={{ marginRight: 10 }} 
                    >
                        <Typography variant="subheader" bold>🔔</Typography>
                    </TouchableOpacity>

                    <View style={styles.pointsBox}>
                        <Animated.View style={{ transform: [{ scale: pointsScale }] }}>
                            <Typography variant="subheader" bold color="#fff" >
                                ⭐ {points}
                            </Typography>
                        </Animated.View>
                    </View>
                </View>
                <View style={[styles.headerRow, { marginTop: 20, justifyContent: "center", alignItems: "center",  }]}>
                    <Typography variant="header" bold style={{ fontSize: 24 }}>
                        TODAY'S HABITS
                    </Typography>
                </View>

                {/* ----------------- Habits List ----------------- */}
                {loading ? (
                    <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 40 }} />
                        ) : habits.length === 0 ? (
                            <View style={styles.emptyContainer}>

                                <Typography variant="smalltext" color="#777" style={{ marginBottom: 16 }}>
                                    You don’t have any habits yet... Tap below to create your first one or get AI-generated habit ideas.
                                </Typography>
                                
                                <Button label="Add My Habit" onPress={() => setAddModalVisible(true)} style = {{ width: "100%", borderWidth: 2, borderColor: colors.darksecondary }} />
                                <Button label="Add AI Habits" onPress={() => setAddAIModalVisible(true)} style={{ marginTop: 10 , width: "100%", borderWidth: 2, borderColor: colors.darksecondary, }} />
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
                        <Button label="Add My Habit" onPress={() => setAddModalVisible(true)} style = {{ width: "100%", borderWidth: 2, borderColor: colors.darksecondary }}/>
                        <Button label="Add AI Habits" onPress={() => setAddAIModalVisible(true)} style={{ marginTop: 10, width: "100%", borderWidth: 2, borderColor: colors.darksecondary, }} />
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

                            {/* AI-Generated Habit Ideas */}
                            {showAiResults && (
                                <>
                                    <Typography variant="smalltext" style={{ marginVertical: 8 }}>
                                        Here are your AI-generated habits to help you reach your goal. 
                                        To add them to your habit list, check the box and click add.
                                    </Typography>

                                    {aiHabits.map((habit, index) => {
                                        const isSelected = selectedHabits[index] ?? false;

                                        return (
                                            <View
                                                key={index}
                                                style={{
                                                    flexDirection: "row",
                                                    alignItems: "flex-start",
                                                    marginBottom: 20,
                                                }}
                                            >
                                                <Checkbox
                                                    value={isSelected}
                                                    onValueChange={() => toggleHabitSelected(index)}
                                                    style={{ marginRight: 12, marginTop: 4 }}
                                                />

                                                <View style={{ flex: 1 }}>
                                                    <Typography variant="subheader">
                                                        {habit.strHabit}
                                                    </Typography>
                                                    <Typography variant="smallertext" color="#666">
                                                        {habit.strDescription}
                                                    </Typography>
                                                </View>
                                            </View>
                                        );
                                    })}

                                    <Button
                                        label="Add AI Habits"
                                        onPress={handleAddSelectedAiHabits}
                                        style={{ marginTop: 10 }}
                                    />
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

                {/* ----------------- Good Job  ----------------- */}           
                <Modal visible={showCongrats} transparent animationType="none">
                    <View style={styles.congratsOverlay}>
                        <Animated.View
                            style={{
                                opacity: fadeAnimation,
                                transform: [{ scale: scaleAnimation }],
                            }}
                        >
                            <ImageBackground
                                source={require("../../assets/images/star.png")}
                                style={styles.starContainer}
                                imageStyle={styles.starImage}
                            >
                                <Typography
                                    variant="header"
                                    bold
                                    color="#333"
                                    style={{ textAlign: "center" }}
                                >
                                    GOOD JOB!
                                </Typography>
                            </ImageBackground>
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
        alignItems: "flex-end"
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
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    starContainer: {
        width: 400,
        height: 400,
        justifyContent: "center",
        alignItems: "center",
    },
    starImage: {
        resizeMode: "contain",
    },
    // congratsCard: {
    // backgroundColor: "#FFEB3B",      // bright yellow
    // paddingVertical: 18,
    // paddingHorizontal: 26,
    // borderRadius: 14,
    // shadowColor: "#000",
    // shadowOpacity: 0.2,
    // shadowRadius: 8,
    // elevation: 5,
    // minWidth: 220,
    // },
});
