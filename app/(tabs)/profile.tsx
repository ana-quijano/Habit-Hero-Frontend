import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useUser } from "@/context/UserContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  ImageBackground,
  Modal,
  StyleSheet,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
// const baseUrl = "http://192.168.4.69:7098";



export default function ProfilePage() {
  const { userId } = useUser();
  const numericUserId = userId ?? 0;
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ✅ UPDATE PROFILE
  const handleUpdate = async () => {
    try {
      const res = await fetch(`${baseUrl}/api/user/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          numericUserId,
          username,
          email,
          password,
        }),
      });

      if (!res.ok) throw new Error();

      Alert.alert("Success", "Profile updated");
      setShowUpdateModal(false);
      setPassword("");
    } catch {
      Alert.alert("Error", "Update failed");
    }
  };

  // ✅ DELETE ACCOUNT + LOGOUT
  const handleDelete = async () => {
    try {
      const res = await fetch(
        `${baseUrl}/api/user/delete/${numericUserId}`,
        { method: "DELETE" }
      );

      if (!res.ok) throw new Error();

      Alert.alert("Account Deleted");
      router.replace("/(auth)/signin"); // ✅ AUTO LOGOUT
    } catch {
      Alert.alert("Error", "Delete failed");
    }
  };

  return (
    <ImageBackground
      source={require("@/assets/images/background2.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Typography  bold style={styles.headerText}>
            PROFILE
          </Typography>

          <View style={styles.avatarBox}>
            <Image
              source={require("@/assets/images/male_avatar.png")}
              style={styles.avatarImage}
            />
          </View>

          <Button
            label="Update Profile"
            onPress={() => setShowUpdateModal(true)}
            style={styles.button}
          />

          <Button
            label="Delete Account"
            onPress={() => setShowDeleteModal(true)}
            style={styles.button}
          />

          {/* ✅ UPDATE MODAL */}
          <Modal transparent visible={showUpdateModal}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalBox}>
                <Typography size={22} bold>
                  Update Profile
                </Typography>

                <TextInput
                  placeholder="Username"
                  value={username}
                  onChangeText={setUsername}
                  style={styles.input}
                  placeholderTextColor="#555"
                />

                <TextInput
                  placeholder="Email"
                  value={email}
                  onChangeText={setEmail}
                  style={styles.input}
                  placeholderTextColor="#555"
                />

                <TextInput
                  placeholder="New Password"
                  value={password}
                  onChangeText={setPassword}
                  style={styles.input}
                  placeholderTextColor="#555"
                />

                <Button label="Save" onPress={handleUpdate} style={styles.button} />
                <Button label="Cancel" onPress={() => setShowUpdateModal(false)} style={styles.button} />
              </View>
            </View>
          </Modal>

          {/* ✅ DELETE MODAL */}
          <Modal transparent visible={showDeleteModal}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalBox}>
                <Typography size={22} bold>
                  Delete Account?
                </Typography>

                <Typography style={styles.modalText}>
                  This cannot be undone.
                </Typography>

                <Button label="Cancel" onPress={() => setShowDeleteModal(false)} style={styles.button} />
                <Button label="Confirm Delete" onPress={handleDelete} style={styles.button} />
              </View>
            </View>
          </Modal>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  background: { flex: 1 },
  container: { flex: 1, alignItems: "center", paddingTop: spacing.lg },

  headerText: { fontSize: 28, marginBottom: spacing.lg },

  avatarBox: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },

  avatarImage: { width: 120, height: 120 },

  button: {
    width: "80%",
    backgroundColor: colors.primary,
    marginVertical: spacing.md,
    paddingVertical: 32,
    borderRadius: 12,
  },

  input: {
    width: "100%",
    borderWidth: 2,
    borderColor: "#000",
    padding: spacing.sm,
    marginVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: "#fff",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  modalBox: {
    backgroundColor: "#fff",
    borderWidth: 3,
    borderColor: "#000",
    borderRadius: 15,
    padding: spacing.lg,
    width: "80%",
    alignItems: "center",
  },

  modalText: { textAlign: "center", marginVertical: spacing.md },
});
