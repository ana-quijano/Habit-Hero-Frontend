import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import React, { useState } from "react";
import {
  Image,
  ImageBackground,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfilePage() {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  return (
    <ImageBackground
                source={require("@/assets/images/background2.png")}
                style={styles.background}
                resizeMode="cover"
            >
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <Typography variant="header" bold style={styles.headerText}>
          PROFILE
        </Typography>

        {/* Avatar */}
        <View style={styles.avatarBox}>
          <Image
            source={require("@/assets/images/male_avatar.png")}
            style={styles.avatarImage}
            resizeMode="contain"
          />
        </View>

        {/* Buttons */}
        <Button
          label="Update Info"
          onPress={() => setShowUpdateModal(true)}
          style={styles.button}
        />

        <Button
          label="Delete Account"
          onPress={() => setShowDeleteModal(true)}
          style={styles.button}
        />

        <Button label="More" onPress={() => {}} style={styles.button} />

        {/* Update Info Modal */}
        <Modal
          transparent
          animationType="fade"
          visible={showUpdateModal}
          onRequestClose={() => setShowUpdateModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Typography size={22} bold>
                Update Information
              </Typography>
              <Typography style={styles.modalText}>
                Here you could display text inputs for updating username,
                password, or email.
              </Typography>
              <TouchableOpacity
                onPress={() => setShowUpdateModal(false)}
                style={styles.modalClose}
              >
                <Typography bold>Close</Typography>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Delete Account Modal */}
        <Modal
          transparent
          animationType="fade"
          visible={showDeleteModal}
          onRequestClose={() => setShowDeleteModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Typography size={22} bold>
                Delete Account?
              </Typography>
              <Typography style={styles.modalText}>
                Are you sure you want to delete your account? This cannot be
                undone.
              </Typography>
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: "#F6C3A1" }]}
                  onPress={() => setShowDeleteModal(false)}
                >
                  <Typography bold>Cancel</Typography>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: "#B5F2A0" }]}
                  onPress={() => {
                    setShowDeleteModal(false);
                    // TODO: Add delete API call
                  }}
                >
                  <Typography bold>Confirm</Typography>
                </TouchableOpacity>
              </View>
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
  headerText: {
    fontSize: 28,
    marginBottom: spacing.lg,
  },
  avatarBox: {
    backgroundColor: colors.lightGreenBackground,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  avatarImage: {
    width: 120,
    height: 120,
  },
  button: {
    width: "80%",
    backgroundColor: colors.primary,
    marginVertical: spacing.md,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalBox: {
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: "#000",
    borderRadius: 15,
    padding: spacing.lg,
    width: "80%",
    alignItems: "center",
  },
  modalText: {
    textAlign: "center",
    marginVertical: spacing.md,
  },
  modalClose: {
    backgroundColor: "#E3F3D9",
    borderWidth: 2,
    borderColor: "#000",
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  modalButtons: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.md,
  },
  modalButton: {
    borderWidth: 2,
    borderColor: "#000",
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
});
