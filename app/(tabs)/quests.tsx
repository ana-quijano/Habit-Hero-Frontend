import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useUser } from "@/context/UserContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { useFocusEffect } from "@react-navigation/native";
import Checkbox from 'expo-checkbox';
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    FlatList,
    Image,
    ImageBackground,
    Modal,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";


const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
// const baseUrl = "http://192.168.4.69:7098";

type Quest = {
    intQuestId: number;
    strQuestName: string;
    decPointsPot: number;
};

type QuestInvite = {
  intUserQuestId: number;
  intQuestId: number;
  strQuestName: string;
  decPoints: number;
};

interface QuestUser {
  intUserId: number;
  strUsername: string;
}

interface QuestHabit {
  strHabitName: string;
  strDescription: string;
}

interface QuestDetails {
  intQuestId: number;
  strQuestName: string;
  intPointsPot: number;
  users: QuestUser[];
  habits: QuestHabit[];
}

export default function QuestsPage() {
    // Passing userId through UserContext
    const { userId, points, setPoints } = useUser();
    const numericUserId = userId ?? 0;
    const [loading, setLoading] = useState(true);
    const [quests, setQuests] = useState<Quest[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newPoints, setNewPoints] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
    const [showQuestDetailsModal, setShowQuestDetailsModal] = useState(false);
    const [questDetails, setQuestDetails] = useState<QuestDetails | null>(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [showAddQuestHabitModal, setShowAddQuestHabitModal] = useState(false);
    const [newHabitName, setNewHabitName] = useState("");
    const [newHabitDescription, setNewHabitDescription] = useState("");
    const [activeQuestId, setActiveQuestId] = useState<number | null>(null);
    const [showInviteMemberModal, setShowInviteMemberModal] = useState(false);
    const [inviteUsername, setInviteUsername] = useState("");
    const [inviteLoading, setInviteLoading] = useState(false);
    const [invites, setInvites] = useState<QuestInvite[]>([]);
    const [showInvitesModal, setShowInvitesModal] = useState(false);
    const fadeAnimation = React.useRef(new Animated.Value(0)).current;
    const scaleAnimation = React.useRef(new Animated.Value(0.9)).current;
    const pointsScale = React.useRef(new Animated.Value(1)).current;


    // ------------------------ FETCH QUESTS ------------------------
    const fetchQuests = async () =>
    {
        try
        {
            setLoading(true);
            console.log("numericUserId:", numericUserId);
            const response = await fetch(`${baseUrl}/api/getuserquests/${numericUserId}`, { method: "GET" });
            if (!response.ok)
            {
                throw new Error("Failed to fetch quests.");
            }

            const data = await response.json();

            const questList: Quest[] = Array.isArray(data.quests) ? data.quests : [];
            setQuests(questList);

            const inviteList: QuestInvite[] = Array.isArray(data.invites) ? data.invites : [];
            setInvites(inviteList);

            if (typeof data.points === "number") {
                setPoints(data.points);
            }
        }
        catch (error: any) 
        {
            Alert.alert("Error", error.message);
            setQuests([]);
            setInvites([]);
        } 
        finally 
        {
            setLoading(false);
        }
    };

    useEffect(() => {
            fetchQuests();
        }, []);

    useEffect(() => {
        console.log("Invites in state:", invites);
        }, [invites]);
    
    // ------------------------ FETCH INVITES ------------------------
    const fetchInvites = async () => {
        if (!numericUserId) return;

        try {
            const response = await fetch(`${baseUrl}/api/getuserinvites/${numericUserId}`);

            if (!response.ok) {
                console.error("Failed to fetch quest invites");
                return;
            }

            const data = await response.json();

            setInvites(data.invites ?? []);
        } catch (error) {
            console.error("Error fetching quest invites:", error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchInvites();

            const intervalId = setInterval(fetchInvites, 15000);

            return () => clearInterval(intervalId);
        }, [userId]) 
    );

    // ------------------------ CREATE NEW QUEST ------------------------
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

            const data = await response.json();
            Alert.alert("Success", "Quest successfully created!");
            setPoints(data.points);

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

    // ------------------------ OPEN QUEST DETAILS ------------------------
    const handleOpenQuestDetails = async (questId: number) => {
        try {
            setDetailsLoading(true);
            setShowQuestDetailsModal(true);
            setActiveQuestId(questId);

            const response = await fetch(`${baseUrl}/api/getquestdetails/${questId}`);

            if (!response.ok) {
            const msg = await response.text();
            throw new Error(msg || "Failed to load quest details.");
            }

            const data: QuestDetails = await response.json();
            setQuestDetails(data);
        } catch (err: any) {
            alert(err.message ?? "Error loading quest details.");
            setQuestDetails(null);
            setShowQuestDetailsModal(false);
        } finally {
            setDetailsLoading(false);
        }
        };

    // ------------------------ ADD QUEST HABIT ------------------------
    const handleAddQuestHabit = async () => {
        if (!activeQuestId) {
            alert("No quest selected.");
            return;
        }

        if (!newHabitName.trim()) {
            alert("Please enter a habit name.");
            return;
        }

        try {
            const response = await fetch(`${baseUrl}/api/quests/addquesthabits`, { 
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    intQuestId: activeQuestId,
                    strHabitName: newHabitName.trim(),
                    strDescription: newHabitDescription.trim(),
                }),
            });

            if (!response.ok) {
            const msg = await response.text();
            throw new Error(msg || "Failed to add quest habit.");
            }

            
            
            // Reset fields and close modal
            setNewHabitName("");
            setNewHabitDescription("");
            setShowAddQuestHabitModal(false);

            // Optionally: refresh quest details to show new habit
            await handleOpenQuestDetails(activeQuestId);
        } catch (err: any) {
            alert(err.message ?? "Error adding quest habit.");
        }
    };

    // ------------------------ INVITE NEW QUEST USER ------------------------
    const handleInviteMember = async () => {
        if (!activeQuestId) {
            Alert.alert("Error", "No quest is selected.");
            return;
        }

        if (!inviteUsername.trim()) {
            Alert.alert("Error", "Please enter a username to invite.");
            return;
        }

        try {
            setInviteLoading(true);
          
            const questId = activeQuestId;

            const response = await fetch(`${baseUrl}/api/quests/inviteuserquest`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    intQuestId: questId,
                    strUserName: inviteUsername.trim(),
                }),
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to invite user.");
            }

            const data = await response.json(); // { userQuestId: ... }

            Alert.alert("Success", "User invited to this quest!", [
                {
                    text: "OK",
                    onPress: () => {
                        setShowInviteMemberModal(false);
                        setShowQuestDetailsModal(true);
                    },
                },
            ]);
        } catch (error: any) {
            Alert.alert("Error", error.message ?? "Failed to invite user.");
        } finally {
            setInviteLoading(false);
        }
    };

    // ------------------------ ACCEPT QUEST INVITE ------------------------
    const handleAcceptInvite = async (invite: QuestInvite) => {
        if (!userId) {
            Alert.alert("Error", "User not found. Please sign in again.");
            return;
        }

        try {
            console.log("✅ Accepting invite:", invite.intUserQuestId);

            const response = await fetch(`${baseUrl}/api/quests/acceptinvite`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                intUserQuestId: invite.intUserQuestId,
                intUserId: userId,
            }),
            });

            if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to accept invite.");
            }

            // Remove this invite from the list
            setInvites((prev) =>
            prev.filter((i) => i.intUserQuestId !== invite.intUserQuestId)
            );

            // Close modal when no more invites
            if (invites.length === 1) setShowInvitesModal(false);
            
            const data = await response.json();
            Alert.alert("Success!", `You joined quest "${invite.strQuestName}".`);
            setPoints(data.points);
            await fetchQuests();

        } catch (err: any) {
            Alert.alert(
            "Error",
            err.message || "Something went wrong while accepting the invite."
            );
        }
        };
    // ------------------------ REJECT QUEST INVITE------------------------
    const handleRejectInvite = async (invite: QuestInvite) => {
        if (!userId) {
            Alert.alert("Error", "User not found. Please sign in again.");
            return;
        }

        try {
            console.log("🗑 Rejecting invite:", invite.intUserQuestId);

            const response = await fetch(`${baseUrl}/api/quest/rejectquestinvite`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                intUserQuestId: invite.intUserQuestId,
                intUserId: userId,
            }),
            });

            if (!response.ok) {
            const errorText = await response.text();
            console.error("Reject invite failed:", errorText);
            throw new Error(errorText || "Failed to reject invite.");
            }

            // Remove this invite from the list
            setInvites((prev) =>
            prev.filter((i) => i.intUserQuestId !== invite.intUserQuestId)
            );

            // Optional: close modal when no more invites
            // if (invites.length === 1) setShowInvitesModal(false);

            Alert.alert(
            "Invite declined",
            `You declined "${invite.strQuestName}".`
            );
        } catch (err: any) {
            Alert.alert(
            "Error",
            err.message || "Something went wrong while rejecting the invite."
            );
        }
    };

    // ------------------------ DELETE QUEST ------------------------
    const deleteQuest = async (questId: number, userId: number) => {
        try {
            const response = await fetch(`${baseUrl}/api/quests/deletequest`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ intQuestId: questId, intUserId: userId }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to delete quest.");
            }

            Alert.alert("Success", "Quest successfully deleted."); 
            setShowQuestDetailsModal(false);                               
            fetchQuests();

        } catch (error: any) {
            Alert.alert("Error", error.message || "Unable to delete quest.");
        }
    };

    const renderQuest = ({ item }: { item: Quest }) => (
        <View style={styles.habitItem}>
            <View style={styles.habitRow}>
                <TouchableOpacity 
                    onPress={() => handleOpenQuestDetails(item.intQuestId)} 
                    style={styles.questTouchArea}
                >
                    <View style={styles.questRow}>
                        <Image
                            source={require("@/assets/images/ship.png")}
                            style={styles.questIcon}
                        />

                        <View style={{ marginLeft: 8 }}>
                            <Typography variant="subheader">
                                {item.strQuestName}
                            </Typography>

                            <Typography variant="smallertext" color="#666">
                                {item.decPointsPot}
                            </Typography>
                        </View>
                    </View>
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
            <View style={styles.container}>
                <View style={[styles.headerRow, { justifyContent: "flex-end" }]}>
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
                        QUESTS
                    </Typography>

                    {invites.length > 0 && (
                        <TouchableOpacity
                        onPress={() => setShowInvitesModal(true)}
                        style={{ marginLeft: 12 }}
                        >
                        <Typography size={22}>💬</Typography>
                        </TouchableOpacity>
                    )}
                </View>
            
                {/* ----------------- QUEST LIST ----------------- */}     
                <FlatList
                    data={quests}
                    keyExtractor={(it) => String(it.intQuestId)}
                    renderItem={renderQuest}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={{
                            backgroundColor: "rgba(255,255,255,0.8)",
                            padding: 12,
                            borderRadius: 8,
                            marginTop: 10
                        }}>
                            <Typography variant="smalltext" color="#777" style={{ fontStyle: "italic" }}>
                            Quests is where you can invite friends to practice habits as a group. 
                            At the start of the quest, each user pays points to a pot. 
                            At the end of the quest, whoever is most consistent with their habits wins the pot!
                            {"\n\n"}
                            Click below to create a quest...
                            </Typography>
                        </View>
                        }
                />

                <Button
                    label="Create New Quest"
                    onPress={() => setShowCreateModal(true)}
                    style = {{ width: "100%", borderWidth: 2, borderColor: colors.darksecondary }}
                />

                {/* ----------------- CREATE QUEST MODAL  ----------------- */}     
                <Modal
                    transparent
                    animationType="fade"
                    visible={showCreateModal}
                    onRequestClose={() => setShowCreateModal(false)}
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <Typography size={22} bold style={{ marginBottom: 20 }}>
                                Create Quest
                            </Typography>

                            {/* Quest Title */}
                            <Typography variant="bodysmall">
                                Quest Name
                            </Typography>
                            <TextInput
                                placeholder=""
                                value={newTitle}
                                onChangeText={setNewTitle}
                                style={styles.input}
                                placeholderTextColor="#555"
                            />

                            {/* Points Pot */}
                            <Typography variant="bodysmall">
                                Points Stake
                            </Typography>
                            <TextInput
                                placeholder="Required points contribution to join quest"
                                value={newPoints}
                                onChangeText={setNewPoints}
                                keyboardType="numeric"
                                style={[styles.input, { marginTop: spacing.sm }]}
                                placeholderTextColor="#999"
                            />

                            {/* End Date */}
                            <Typography variant="bodysmall">
                                End Date
                            </Typography>
                            <TextInput
                                style={styles.input}
                                placeholder="MM-DD-YYYY"
                                placeholderTextColor="#999"
                            />

                            <Button label="Create" 
                                onPress={handleCreateQuest}
                                style={{ marginTop: 10 }} />

                            <Button label="Cancel"
                                onPress={() => setShowCreateModal(false)}
                                style={{ marginTop: 10 }}
                            />
                        </View>
                    </View>
                </Modal>

                {/* ----------------- QUEST INVITES MODAL ----------------- */}
                <Modal
                transparent
                animationType="fade"
                visible={showInvitesModal}
                onRequestClose={() => setShowInvitesModal(false)}
                >
                <View style={styles.invitesOverlay}>
                    <View style={styles.invitesCard}>
                    <Typography variant="header" bold style={{ marginBottom: 12 }}>
                        Quest Invites
                    </Typography>

                    {invites.length === 0 ? (
                        <Typography variant="smalltext" style={{ fontStyle: "italic" }}>
                            You don’t have any pending invites.
                        </Typography>
                        ) : (
                        invites.map((invite) => (
                            <View key={invite.intUserQuestId} style={styles.inviteCard}>
                                <Typography variant="subheader">
                                    {invite.strQuestName}
                                </Typography>
                                <Typography variant="smalltext" style={{ marginTop: 2 }}>
                                    Stake: {invite.decPoints}
                                </Typography>

                                <View style={styles.inviteButtons}>
                                    <Button
                                    label="Accept"
                                    textStyle={{ fontSize: 16 }}
                                    onPress={() => handleAcceptInvite(invite)}
                                    style={{ marginRight: 2,  flexShrink: 1  }}
                                    />
                                    <Button
                                    label="Reject"
                                    textStyle={{ fontSize: 16 }}
                                    onPress={() => handleRejectInvite(invite)}
                                    style={{ flexShrink: 1 }}
                                    variant="secondary"
                                    />
                                </View>
                            </View>
                        ))
                        )}

                    <Button
                        label="Close"
                        onPress={() => setShowInvitesModal(false)}
                        style={{ marginTop: 16 }}
                    />
                    </View>
                </View>
                </Modal>
                
                {/* ----------------- QUEST DETAILS MODAL  ----------------- */}   
                <Modal
                    transparent
                    animationType="fade"
                    visible={showQuestDetailsModal && !showAddQuestHabitModal}
                    onRequestClose={() => setShowQuestDetailsModal(false)}
                    >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                        {detailsLoading || !questDetails ? (
                            <ActivityIndicator />
                        ) : (
                            <>
                            {/* Quest name */}
                            <Typography size={20} bold>
                                {questDetails.strQuestName}
                            </Typography>

                            {/* Points pot */}
                            <Typography style={{ marginTop: 8 }}>
                                Total Pot: {questDetails.intPointsPot}
                            </Typography>

                            {/* Users */}
                            <View style={styles.sectionContainerBlue}>
                                <Typography variant="subheader" style={{ marginTop: 2 }}>
                                    Players in Quest:
                                </Typography>

                                {questDetails.users.length === 0 ? (
                                    <Typography variant="smalltext" size={18} style={{ marginTop: 4, fontStyle: "italic" }}>No players yet.</Typography>
                                ) : (
                                    questDetails.users.map(user => (
                                    <Typography variant="smalltext" size={18} key={user.intUserId} style={{ marginTop: 4, paddingLeft: 12  }}>
                                        • {user.strUsername}
                                    </Typography>
                                    ))
                                )}
                            </View>

                            {/* Habits */}
                            <View style={styles.sectionContainerGreen}>
                                <Typography variant="subheader" style={{ marginTop: 2}}>
                                    Quest Habits:
                                </Typography>

                                {questDetails.habits.length === 0 ? (
                                    <Typography variant="smalltext" size={18} style={{ marginTop: 4, fontStyle: "italic" }}>No habits added yet.</Typography>
                                ) : (
                                    questDetails.habits.map((habit, index) => (
                                    <View key={index} 
                                        style={{ marginTop: 6, flexDirection: "row", alignItems: "flex-start", paddingLeft: 12 }}>
                                        <Checkbox
                                        
                                            style={{ marginRight: 12, marginTop: 4 }}
                                        />
                                        <View style={{ flex: 1 }}>
                                            <Typography variant="subheader" size={14}>{habit.strHabitName}</Typography>
                                            {habit.strDescription ? (
                                            <Typography variant="smallertext">{habit.strDescription}</Typography>
                                            ) : null}
                                        </View>
                                    </View>
                                    ))
                                )}
                            </View>
                            {/* button */}
                            <View style={styles.modalButtons}>
                                <View style={styles.modalButtonWrapper}>
                                    <Button
                                        label="Add Quest Habits"
                                        onPress={() => {
                                            setShowQuestDetailsModal(false);
                                            setShowAddQuestHabitModal(true);
                                        }}
                                        style={{ marginTop: 10 }}
                                    />
                                    <Button
                                        label="Add Quest Members"
                                        onPress={() => {
                                            setShowQuestDetailsModal(false);
                                            setInviteUsername("");             
                                            setShowInviteMemberModal(true);    
                                        }}
                                        style={{ marginTop: 10 }}
                                    />
                                    <Button
                                        label="Delete Quest"
                                        onPress={() => {
                                            Alert.alert(
                                                "Confirm Delete",
                                                "Are you sure you want to delete this quest?",
                                                [
                                                    { text: "Cancel", style: "cancel" },
                                                    {
                                                        text: "Delete",
                                                        style: "destructive",
                                                        onPress: () => deleteQuest(questDetails.intQuestId, numericUserId),
                                                    },
                                                ]
                                            );
                                        }}
                                        style={{ marginTop: 10 }}
                                    />
                                    <Button
                                        label="Close"
                                        onPress={() => setShowQuestDetailsModal(false)}
                                        style ={{ marginTop: 10}}
                                    />
                                </View>
                            </View>
                            </>
                        )}
                        </View>
                    </View>
                </Modal>

                {/* ----------------- ADD QUEST HABIT MODAL  ----------------- */}
                <Modal
                    transparent
                    animationType="fade"
                    visible={showAddQuestHabitModal}
                    onRequestClose={() => setShowAddQuestHabitModal(false)}
                    >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            {/* Header */}
                            <Typography size={20} bold>
                                Add Quest Habit
                            </Typography>

                            {/* Habit name */}
                            <TextInput
                                placeholder="Habit name"
                                value={newHabitName}
                                onChangeText={setNewHabitName}
                                style={styles.input}
                            />

                            {/* Habit description */}
                            <TextInput
                                placeholder="Description (optional)"
                                value={newHabitDescription}
                                onChangeText={setNewHabitDescription}
                                style={styles.input}
                                multiline
                            />

                            {/* Buttons */}
                            <View style={styles.modalButtons}>
                                <View style={styles.modalButtonWrapper}>
                                    <Button
                                        label="Save Habit"
                                        onPress={handleAddQuestHabit}
                                        style={{ marginVertical: 5 }}
                                    />
                                    <Button
                                        label="Cancel"
                                        onPress={() => {
                                        setShowAddQuestHabitModal(false);
                                        setShowQuestDetailsModal(true);
                                        }}
                                        style={{ marginVertical: 5 }}
                                    />
                                </View>
                            </View>
                        </View>
                    </View>
                </Modal>

                <Modal
                    visible={showInviteMemberModal}
                    transparent
                    animationType="fade"
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <Typography
                                size={20}
                                bold
                                style={{ marginBottom: 8 }}
                            >
                                Invite User
                            </Typography>

                            <Typography
                                size={14}
                                style={{ textAlign: "center", marginBottom: 12 }}
                            >
                                Enter the username of the player you want to invite.
                            </Typography>

                            <TextInput
                                value={inviteUsername}
                                onChangeText={setInviteUsername}
                                placeholder="Username"
                                autoCapitalize="none"
                                style={styles.input}
                            />

                            <View style={styles.modalButtons}>
                                <View style={styles.modalButtonWrapper}>
                                    <Button
                                        style={{ marginVertical: 5 }}
                                        label={inviteLoading ? "Sending..." : "Send Invite"}
                                        onPress={handleInviteMember}
                                        disabled={inviteLoading}
                                    />
                                    <Button
                                        style={{ marginVertical: 5 }}
                                        label="Cancel"
                                        onPress={() => {
                                            setShowInviteMemberModal(false);
                                            setShowQuestDetailsModal(true); // go back to details modal
                                        }}
                                    />
                                </View>
                            </View>
                        </View>
                    </View>
                </Modal>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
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

    sectionContainerBlue: {
        backgroundColor: "#b7e8e9ff", 
        
        borderColor: "black",
        padding: 12,
        borderRadius: 8,
        marginTop: 16
    },

    sectionContainerGreen: {
        backgroundColor: "#cce9bfff", 
        borderWidth: 1,
        borderColor: "black",
        padding: 12,
        borderRadius: 8,
        marginTop: 16
    },

    invitesOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    invitesCard: {
        width: "85%",
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
    },
    inviteCard: {
        marginBottom: 16,
        padding: 12,
        borderWidth: 1,
        backgroundColor: "white",
        borderColor: "black",
        borderRadius: 8,
    },
    inviteRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
    },

    inviteButtons: {
        marginTop: 10,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "flex-start",
        gap: 10,
        width: "100%",
    },
    questTouchArea: {
    flexDirection: "row",
    alignItems: "center",
},

questRow: {
    flexDirection: "row",
    alignItems: "center",
},

questIcon: {
    width: 28,
    height: 28,
    marginRight: 6,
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
