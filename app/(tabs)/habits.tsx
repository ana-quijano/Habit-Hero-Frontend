import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";

interface Habit {
  intHabitId: number;
  strHabit: string;
  strDescription: string;
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // Fetch habits for a given user
  const fetchHabits = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/habits/user/1`); // replace 1 with logged-in user ID
      if (!response.ok) throw new Error("Failed to fetch habits");
      const data = await response.json();
      setHabits(data);
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const handleOpenHabit = (habit: Habit) => {
    setSelectedHabit(habit);
    setEditName(habit.strHabit);
    setEditDescription(habit.strDescription);
    setModalVisible(true);
    setEditing(false);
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

  const renderItem = ({ item }: { item: Habit }) => (
    <TouchableOpacity
      style={styles.habitItem}
      onPress={() => handleOpenHabit(item)}
    >
      <Typography variant="subheader" bold>
        {item.strHabit}
      </Typography>
      <Typography variant="body" color="#666">
        {item.strDescription}
      </Typography>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Typography variant="header" bold>
        Your Habits 🌱
      </Typography>

      <FlatList
        data={habits}
        renderItem={renderItem}
        keyExtractor={(item) => item.intHabitId.toString()}
        contentContainerStyle={styles.list}
      />

      {/* Habit Modal */}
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
                  <Button label="Edit" onPress={() => setEditing(true)} />
                  <Button label="Delete" onPress={handleDeleteHabit} />
                  <Button label="Close" onPress={() => setModalVisible(false)} />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9F9F9", padding: 20 },
  list: { paddingBottom: 30 },
  habitItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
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
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
});
