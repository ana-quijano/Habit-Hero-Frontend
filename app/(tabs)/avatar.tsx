import { Button } from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useUser } from "@/context/UserContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ───────────────────────────────────────────────────────────────────────────────
// 1) Local asset manifest: map backend item "slug" -> local image require()
// ───────────────────────────────────────────────────────────────────────────────
const ITEM_ASSETS: Record<string, number> = {
  carrot: require("@/assets/crops/Carrot.png"),
  strawberry: require("@/assets/crops/Strawberry.png"),
  pumpkin: require("@/assets/crops/Pumpkin.png"),
  water_bottle: require("@/assets/crops/Water.png"),
  corn: require("@/assets/crops/Corn.png"),
  eggplant: require("@/assets/crops/Eggplant.png"),
  tomato: require("@/assets/crops/Tomato.png"),
  red_cabbage: require("@/assets/crops/Red_Cabbage.png"),
  grape: require("@/assets/crops/Grape.png"),
  hops: require("@/assets/crops/Hops.png"),
  potato: require("@/assets/crops/Potato.png"),
  melon: require("@/assets/crops/Melon.png"),
  rhubarb: require("@/assets/crops/Rhubarb.png"),
};

const FALLBACK_ASSET = require("@/assets/crops/Tomato.png");

// Change this if you use env-config; kept explicit for clarity
const baseUrl = "https://habitheroapi-bdcbazebb5czbkc5.centralus-01.azurewebsites.net";
// const baseUrl = "http://192.168.4.69:7098";
type InventoryItem = {
  id: number | string;
  name: string;
  slug: string; // must match keys in ITEM_ASSETS
  quantity: number;
};


const MAX_SLOTS = 5;

// Ten avatar choices (placeholders use Dragon.png to avoid Metro errors).
// Replace image requires as you add new assets.
const AVATAR_CHOICES: { key: string; label: string; src: number }[] = [
  { key: "dragon", label: "Dragon", src: require("@/assets/avatars/Dragon.png") },
  { key: "dinosaur", label: "Dinosaur", src: require("@/assets/avatars/Dinosaur.png") },
  { key: "turtle", label: "Turtle", src: require("@/assets/avatars/Turtle.png") },
  { key: "fox", label: "Fox", src: require("@/assets/avatars/Fox.png") },
  { key: "lion", label: "Lion", src: require("@/assets/avatars/Lion.png") },
  { key: "panda", label: "Panda", src: require("@/assets/avatars/Panda.png") },
  { key: "chinchilla", label: "Chinchilla", src: require("@/assets/avatars/Chinchilla.png") },
  { key: "penguin", label: "Penguin", src: require("@/assets/avatars/Penguin.png") },
  { key: "axolotl", label: "Axolotl", src: require("@/assets/avatars/Axolotl.png") },
  { key: "octopus", label: "Octopus", src: require("@/assets/avatars/Octopus.png") },
  { key: "tiger", label: "Tiger", src: require("@/assets/avatars/Tiger.png") },
  { key: "blob", label: "Blob", src: require("@/assets/avatars/Blob.png") },
];
// Map backend avatar image names → local assets
const AVATAR_IMAGES: Record<string, any> = {
  "dragon.png": require("@/assets/avatars/Dragon.png"),
  "dinosaur.png": require("@/assets/avatars/Dinosaur.png"),
  "turtle.png": require("@/assets/avatars/Turtle.png"),
  "fox.png": require("@/assets/avatars/Fox.png"),
  "lion.png": require("@/assets/avatars/Lion.png"),
  "panda.png": require("@/assets/avatars/Panda.png"),
  "chinchilla.png": require("@/assets/avatars/Chinchilla.png"),
  "penguin.png": require("@/assets/avatars/Penguin.png"),
  "axolotl.png": require("@/assets/avatars/Axolotl.png"),
  "octopus.png": require("@/assets/avatars/Octopus.png"),
  "tiger.png": require("@/assets/avatars/Tiger.png"),
  "blob.png": require("@/assets/avatars/Blob.png"),
};

const StatBar = ({ label, value, color }: { label: string; value: number; color: string }) => {
  const pct = Math.max(0, Math.min(100, value || 0));

  return (
    <View style={{ alignItems: "center", marginTop: 8 }}>
      {/* Bar container */}
      <View style={styles.statBarContainer}>
        {/* Filled section */}
        <View style={[styles.statBarFill, { width: `${pct}%`, backgroundColor: color }]} />
        {/* Centered percentage text */}
        <View style={styles.statBarOverlay}>
          <Typography size={20} bold color="#000">
            {pct}%
          </Typography>
        </View>
      </View>

      {/* Label below */}
      <Typography variant="caption" bold color="#000">
        {label.toUpperCase()}
      </Typography>
    </View>
  );
};

export default function AvatarPage() {
  const { userId } = useUser();
  const numericUserId = userId ?? 0;
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [health, setHealth] = useState(50);
  const [happiness, setHappiness] = useState(80);
  const [imageName, setImageName] = useState("Dragon.png");


  // Avatar state
  const [avatarKey, setAvatarKey] = useState(AVATAR_CHOICES[0].key);
  const [avatarName, setAvatarName] = useState("Dean the Dragon");
  const [avatarImageName, setAvatarImageName] = useState("");
  const [particles, setParticles] = useState<
    { id: number; x: number; y: number; type: "heart" | "star" }[]
  >([]);

  const currentAvatar = useMemo(
    () => AVATAR_CHOICES.find((a) => a.key === avatarKey) ?? AVATAR_CHOICES[0],
    [avatarKey]
  );
  // Use backend image name → local image asset
  const avatarImageSource =
    AVATAR_IMAGES[imageName?.toLowerCase()] ??
    AVATAR_IMAGES["dragon.png"]; // fallback


  // Avatar bounce & hover highlight
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const jumpAnim = useRef(new Animated.Value(0)).current;


  // Avatar layout (used as a drop target bounds)
  const avatarBoxRef = useRef<View | null>(null);
  const [avatarLayout, setAvatarLayout] = useState({ x: 0, y: 0, w: 0, h: 0 });

  // Global drag overlay state (so items can leave their boxes while dragging)
  const [draggingItem, setDraggingItem] = useState<InventoryItem | null>(null);
  const dragPos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current; // absolute screen coords (left/top)
  const dragSize = 88; // px square visual while dragging

  useEffect(() => {
    loadInventory();
  }, []);
  useFocusEffect(
    React.useCallback(() => {
      loadInventory();
    }, [])
  );

  const loadInventory = async () => {
    try {
      setLoading(true);

      const testUrl = `${baseUrl}/api/avatar/getInventory/${numericUserId}`;
      console.log(testUrl)
      const res = await fetch(testUrl);
      if (!res.ok) throw new Error("Failed to load inventory");

      const data = await res.json();

      // Load avatar stats if backend sends them
      if (data.health !== undefined) setHealth(data.health);
      if (data.happiness !== undefined) setHappiness(data.happiness);
      if (data.imageName !== undefined) setImageName(data.imageName);
      if (data.avatarName !== undefined) {
        setAvatarName(data.avatarName);

        // If the avatar has NO stored name → open naming modal automatically
        if (!data.avatarName || data.avatarName.trim() === "") {
          setNameModalVisible(true);
        }
      }

      // Expecting: { items: [{ id, name, slug, quantity }, ...] }
      setInventory(
        Array.isArray(data?.items)
          ? data.items
            // make sure quantity is always a number
            .map((i: any) => ({
              ...i,
              quantity: i.quantity ?? 0,
            }))
            // keep a stable order for the slots
            .sort(
              (a: any, b: any) => Number(a.id) - Number(b.id)
            )
          : []
      );
    } catch (err) {
      console.error("Inventory load error:", err);
      Alert.alert("Error", "Failed to load inventory.");
    } finally {
      setLoading(false);
    }
  };



  const onRefresh = async () => {
    setRefreshing(true);
    await loadInventory();
    setRefreshing(false);
  };

  // Helper: does a screen (x,y) fall within the avatar box?
  const isOverAvatar = (pageX: number, pageY: number) => {
    const { x, y, w, h } = avatarLayout;
    return pageX >= x && pageX <= x + w && pageY >= y && pageY <= y + h;
  };

  const animateEat = () => {
    playRandomAvatarAnimation();
  };


  const playRandomAvatarAnimation = () => {
    const isHappy = happiness >= 60;
    const isSad = happiness < 30;

    // SAD SLUMP — slow droop downward
    if (isSad) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 0.85,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(jumpAnim, {
          toValue: 12,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.delay(300),
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1.0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(jumpAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]),
      ]).start();

      return;
    }

    // Calm animations
    const calmAnimations = [
      Animated.sequence([
        Animated.timing(jumpAnim, { toValue: -18, duration: 140, useNativeDriver: true }),
        Animated.timing(jumpAnim, { toValue: 0, duration: 140, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.15, duration: 180, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1.0, duration: 180, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(jumpAnim, { toValue: -6, duration: 80, useNativeDriver: true }),
        Animated.timing(jumpAnim, { toValue: 6, duration: 80, useNativeDriver: true }),
        Animated.timing(jumpAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
      ]),
    ];

    // Happy animations
    const happyAnimations = [
      Animated.sequence([
        Animated.timing(jumpAnim, { toValue: -28, duration: 130, useNativeDriver: true }),
        Animated.timing(jumpAnim, { toValue: 0, duration: 130, useNativeDriver: true }),
        Animated.timing(jumpAnim, { toValue: -18, duration: 110, useNativeDriver: true }),
        Animated.timing(jumpAnim, { toValue: 0, duration: 110, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(rotateAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(rotateAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.3, duration: 140, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 0.85, duration: 140, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1.0, duration: 160, useNativeDriver: true }),
      ]),
    ];

    const pool = isHappy ? happyAnimations : calmAnimations;
    const idx = Math.floor(Math.random() * pool.length);
    pool[idx].start();
  };

  const spawnParticles = () => {
    const centerX = avatarLayout.x + avatarLayout.w / 2;
    const centerY = avatarLayout.y + avatarLayout.h / 2;

    const particleTypes: Array<"heart" | "star"> = ["heart", "star"];

    const newParticles = Array.from({ length: 5 }).map(() => ({
      id: Date.now() + Math.random(),
      x: centerX + (Math.random() * 80 - 40),
      y: centerY + (Math.random() * 60 - 30),
      type: particleTypes[Math.floor(Math.random() * particleTypes.length)],
    }));

    // ADD
    setParticles((prev) => [...prev, ...newParticles]);

    // REMOVE AFTER 500ms
    setTimeout(() => {
      setParticles((prev) => prev.filter(p => !newParticles.some(n => n.id === p.id)));
    }, 500);
  };



  // ────────────────────────────────────────────────────────────────────────────
  // Per-item PanResponder: enables starting a global drag overlay
  // ────────────────────────────────────────────────────────────────────────────
  // ────────────────────────────────────────────────────────────────────────────
  // Per-item PanResponder: enables starting a global drag overlay (with optimistic updates)
  // ────────────────────────────────────────────────────────────────────────────
  const useItemDrag = (item: InventoryItem) =>
    useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onPanResponderGrant: (_evt, gesture) => {
            // Begin drag visual feedback
            Animated.timing(glowAnim, {
              toValue: 0.8,
              duration: 120,
              useNativeDriver: true,
            }).start();

            setDraggingItem(item);
            dragPos.setValue({
              x: gesture.x0 - dragSize / 2,
              y: gesture.y0 - dragSize / 2,
            });

            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
          },

          onPanResponderMove: (_evt, gesture) => {
            // Move drag overlay
            dragPos.setValue({
              x: gesture.moveX - dragSize / 2,
              y: gesture.moveY - dragSize / 2,
            });

            // Glow brighter when hovering over avatar
            const over = isOverAvatar(gesture.moveX, gesture.moveY);
            Animated.timing(glowAnim, {
              toValue: over ? 1 : 0.6,
              duration: 80,
              useNativeDriver: true,
            }).start();
          },

          onPanResponderRelease: (_evt, gesture) => {
            Animated.timing(glowAnim, {
              toValue: 0,
              duration: 120,
              useNativeDriver: true,
            }).start();

            const droppedOnAvatar = isOverAvatar(gesture.moveX, gesture.moveY);
            const consumedId = item.id;
            const itemSlug = item.slug;

            // 🔹 snapshot of inventory for rollback
            const previousInventory = [...inventory];

            setDraggingItem(null);

            if (droppedOnAvatar) {
              // 1️⃣ Optimistically update inventory
              setInventory((prev) =>
                prev
                  .map((i) =>
                    i.id === consumedId
                      ? { ...i, quantity: i.quantity - 1 }
                      : i
                  )
                  .filter((i) => i.quantity > 0)
              );

              // 2️⃣ Visual feedback
              animateEat();
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success
              ).catch(() => { });
              spawnParticles();

              // 3️⃣ Backend call
              fetch(
                `${baseUrl}/api/avatar/updateInventory/${numericUserId}/${itemSlug}`,
                {
                  method: "GET",
                }
              )
                .then(async (res) => {
                  if (!res.ok) throw new Error("Failed to update inventory");
                  const data = await res.json();
                  // sort + normalize from backend
                  setInventory(
                    Array.isArray(data.items)
                      ? data.items
                        .map((i: any) => ({
                          ...i,
                          quantity: i.quantity ?? 0,
                        }))
                        .sort(
                          (a: any, b: any) =>
                            Number(a.id) - Number(b.id)
                        )
                      : []
                  );

                  // ⭐ Update avatar stats from backend
                  if (data.health !== undefined) setHealth(data.health);
                  if (data.happiness !== undefined) setHappiness(data.happiness);

                })
                .catch((err) => {
                  console.error("Inventory update failed:", err);
                  // 4️⃣ Roll back on error
                  setInventory(previousInventory);
                });
            } else {
              // Cancel drag
              Haptics.impactAsync(
                Haptics.ImpactFeedbackStyle.Light
              ).catch(() => { });
            }
          },

          onPanResponderTerminate: () => {
            setDraggingItem(null);
            Animated.timing(glowAnim, {
              toValue: 0,
              duration: 120,
              useNativeDriver: true,
            }).start();
          },
        }),
      // 🔹 include inventory so the snapshot is fresh
      [avatarLayout, inventory]
    );

  // Stationary slots row (single row) — larger sizing
  const renderSlotsRow = () => {
    const slots = Array.from({ length: MAX_SLOTS });

    return (
      <View style={styles.slotsRow}>
        {slots.map((_, idx) => {
          const item = inventory[idx];
          const key = item ? String(item.id) : `empty-${idx}`;

          // Always call the hook, even if item is undefined.
          const pan = useItemDrag(item ?? { id: key, name: "", slug: "" });

          if (!item) {
            return (
              <TouchableOpacity
                key={key}
                style={styles.emptySlot}
                onPress={() => router.push(`/(tabs)/shop?userId=${numericUserId}`)}
                accessibilityRole="button"
                accessibilityLabel={`Empty slot ${idx + 1}. Tap to open shop.`}
              >
                <Typography size={28} bold>
                  +
                </Typography>
              </TouchableOpacity>
            );
          }

          const src = ITEM_ASSETS[item.slug] ?? FALLBACK_ASSET;

          return (
            <View key={key} style={styles.filledSlot}>
              <Animated.View {...pan.panHandlers} style={styles.itemTouchArea}>
                <Image source={src} style={styles.itemImage} />
                <View style={styles.quantityBadge}>
                  <Typography size={12} bold color="#fff">
                    x{item.quantity ?? 0}
                  </Typography>
                </View>
              </Animated.View>
            </View>

          );
        })}
      </View>
    );
  };

  // Avatar selection modal state & UI
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [pendingAvatarKey, setPendingAvatarKey] = useState<string>(AVATAR_CHOICES[0].key);
  const [pendingAvatarName, setPendingAvatarName] = useState<string>("");
  const [nameModalVisible, setNameModalVisible] = useState(false);
  const [tempName, setTempName] = useState("");

  const openAvatarModal = () => {
    setPendingAvatarKey(avatarKey);
    setPendingAvatarName(avatarName);
    setAvatarModalVisible(true);
  };

  const confirmAvatar = async () => {
    const finalName = pendingAvatarName?.trim() || avatarName;

    try {
      const res = await fetch(`${baseUrl}/api/avatar/setavatar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: numericUserId,
          avatarKey: pendingAvatarKey,
          avatarName: finalName,
        }),
      });

      if (!res.ok) throw new Error("Avatar creation failed");
      const data = await res.json();

      // Update UI from backend response
      setAvatarName(data.avatarName);
      setImageName(data.imageName);
      setHealth(data.health);
      setHappiness(data.happiness);

      // New avatars have empty inventories
      setInventory([]);

      setAvatarModalVisible(false);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Could not create avatar.");
    }
  };

  const saveAvatarName = async () => {
    if (!tempName.trim()) {
      Alert.alert("Name required", "Please enter a valid name.");
      return;
    }

    try {
      // Add this (new API call)
      const setNameUrl = `${baseUrl}/api/avatar/setname`;
      const res = await fetch(setNameUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: numericUserId,
          name: tempName.trim(),
        }),
      });

      if (!res.ok) throw new Error("Failed to update avatar name");

      setAvatarName(tempName.trim());
      setNameModalVisible(false);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Unable to save name.");
    }
  };

  return (
    <ImageBackground
      source={require("@/assets/images/background.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={{ flex: 1, alignItems: "center" }}>
        {/* Avatar section */}
        <View style={styles.avatarSection}>
          <View
            ref={avatarBoxRef}
            onLayout={() => {
              avatarBoxRef.current?.measure((_x, _y, w, h, pageX, pageY) => {
                setAvatarLayout({ x: pageX, y: pageY, w, h });
              });
            }}
            style={styles.avatarBox}
          >
            <Animated.Image
              source={avatarImageSource}
              resizeMode="contain"
              style={[
                styles.avatar,
                {
                  transform: [
                    { scale: scaleAnim },
                    { translateY: jumpAnim },
                    {
                      rotate: rotateAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0deg", "360deg"],
                      }),
                    },
                  ],
                },
              ]}
            />
          </View>
          {/* Avatar name + health inside an opaque box */}
          <View style={styles.statusBox}>
            <View style={{ alignItems: "center", marginTop: 8 }}>
              <Typography variant="header" bold size={26} style={{ textAlign: "center" }}>
                {avatarName}
              </Typography>
            </View>
            <StatBar label="Health" value={health} color="#ff4d4d" />
            <StatBar label="Happiness" value={happiness} color="#4dc3ff" />

          </View>
        </View>

        {/* Inventory Title */}
        <Typography variant="subheader" bold style={styles.inventoryTitle}>
          INVENTORY
        </Typography>

        {/* Stationary single row of slots */}
        {renderSlotsRow()}

        {/* Create Button */}
        <Button label="Edit Avatar" onPress={openAvatarModal} style = {{ width: "80%", borderWidth: 2, borderColor: colors.darksecondary }} />


        {/* Global drag overlay that follows the finger (absolute positioning) */}
        {draggingItem && (
          <Animated.View style={[styles.dragOverlay, { left: dragPos.x, top: dragPos.y }]}
            pointerEvents="none"
          >
            <Image
              source={ITEM_ASSETS[draggingItem.slug] ?? FALLBACK_ASSET}
              style={{ width: dragSize, height: dragSize }}
              resizeMode="contain"
            />
          </Animated.View>
        )}
        {/* ────────────────────────────────────────────── */}
        {/* Avatar Name Modal                             */}
        {/* ────────────────────────────────────────────── */}
        
        <Modal visible={nameModalVisible} transparent animationType="fade">
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.6)",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                backgroundColor: "#fff",
                padding: 20,
                borderRadius: 12,
                width: "80%",
                maxWidth: 360,
              }}
            >
              <Typography size={22} bold style={{ marginBottom: 12 }}>
                Name your avatar
              </Typography>

              <TextInput
                value={tempName}
                onChangeText={setTempName}
                placeholder="Enter avatar name"
                style={{
                  borderWidth: 2,
                  borderColor: "#000",
                  borderRadius: 8,
                  padding: 10,
                  marginBottom: 20,
                }}
                placeholderTextColor="#777"
              />

              <Button label="Save" onPress={saveAvatarName} style={{ marginBottom: 12 }} />
              <Button label="Cancel" onPress={() => setNameModalVisible(false)} />
            </View>
          </View>
        </Modal>

        {/* Avatar Creation Modal */}
        { /* keep your modal here unchanged */}
        {/* Avatar Selection Modal */}
        <Modal
          visible={avatarModalVisible}
          animationType="fade"
          transparent
          onRequestClose={() => setAvatarModalVisible(false)}
        >
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0} // tweak as needed
          >
          <Pressable style={styles.modalBackdrop} onPress={() => setAvatarModalVisible(false)}>
            <Pressable style={styles.modalCard} onPress={() => { }}>
              <Typography size={22} bold style={{ marginBottom: spacing.md }}>
                Create New Avatar
              </Typography>

              <Typography variant="body" style={{ marginBottom: spacing.sm }}>
                Choose one and give it a name.
              </Typography>

              <ScrollView contentContainerStyle={styles.avatarsGrid}>
                {AVATAR_CHOICES.map((opt) => (
                  <TouchableOpacity
                    key={opt.key}
                    onPress={() => setPendingAvatarKey(opt.key)}
                    style={[
                      styles.avatarChoice,
                      pendingAvatarKey === opt.key && styles.avatarChoiceSelected,
                    ]}
                  >
                    <Image source={opt.src} style={styles.avatarChoiceImg} />
                    <Typography variant="caption" bold>
                      {opt.label}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TextInput
                placeholder="Avatar name"
                value={pendingAvatarName}
                onChangeText={setPendingAvatarName}
                style={styles.nameInput}
                placeholderTextColor="#666"
              />

              <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.md }}>
                <Button label="Cancel" onPress={() => setAvatarModalVisible(false)} style={{ flex: 1 }} />
                <Button label="Confirm" onPress={confirmAvatar} style={{ flex: 1 }} />
              </View>
            </Pressable>
          </Pressable>
          </KeyboardAvoidingView>
        </Modal>
        {particles.map((p) => (
          <Animated.Image
            key={p.id}
            source={
              p.type === "heart"
                ? require("@/assets/images/Heart.png")
                : require("@/assets/images/star.png")
            }
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              width: 60,
              height: 60,
            }}
            resizeMode="contain"
          />
        ))}

      </SafeAreaView>
    </ImageBackground>
  );

}

const styles = StyleSheet.create({
  background: { flex: 1 },
  scrollWrap: {
    alignItems: "center",
    paddingVertical: spacing.xl,
    paddingBottom: spacing.sm,
    rowGap: spacing.lg,
  },
  avatarAndTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  avatarSection: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  avatarBox: {
    borderRadius: 24,
    padding: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    backgroundColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 14,
    shadowOpacity: 0.2,
    elevation: 8,
  },
  avatar: {
    width: 240,
    height: 240,
  },
  statusContainer: { width: "88%", marginVertical: spacing.md, paddingHorizontal: spacing.md },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
    justifyContent: "space-between",
  },
  barOutline: {
    flex: 1,
    height: 16,
    borderWidth: 2,
    borderColor: "#000",
    backgroundColor: "#fff",
    marginRight: spacing.sm,
  },
  barFill: { height: "100%", backgroundColor: "#0b97c2ff" },

  inventoryTitle: {
    alignSelf: "flex-start",
    marginLeft: spacing.xl,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },

  // Stationary single row of larger slots
  // OPTION 1 – Wide Shelf Row
  // OPTION 2 – Pixel Crate Row
  // OPTION 2 – Responsive Pixel Crate Row
  slotsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: "rgba(0,0,0,0.15)",
    borderRadius: 12,
    width: "92%",
    alignSelf: "center",
    marginTop: spacing.sm,
  },

  filledSlot: {
    width: "17%",                 // ✔ Auto-fits 5 slots
    aspectRatio: 1,               // ✔ Makes perfect squares
    backgroundColor: "#dcd2b1",
    borderWidth: 3,
    borderColor: "#8b6c42",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  emptySlot: {
    width: "17%",                 // ✔ Same responsive width
    aspectRatio: 1,
    backgroundColor: "#f2ead2",
    borderWidth: 3,
    borderColor: "#8b6c42",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  itemTouchArea: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  itemImage: { width: 60, height: 60 },

  // Global drag overlay
  dragOverlay: {
    position: "absolute",
    zIndex: 1000,
  },

  // Modal styling
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 520,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: spacing.lg,
  },
  avatarsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.md,
    columnGap: spacing.sm,
  },
  avatarChoice: {
    width: "31%",
    aspectRatio: 1,
    borderWidth: 2,
    borderColor: "#000",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.sm,
    backgroundColor: "#F8F8F8",
  },
  avatarChoiceSelected: {
    backgroundColor: "#E6F4FE",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarChoiceImg: { width: "70%", height: "70%", resizeMode: "contain", marginBottom: 4 },
  nameInput: {
    borderWidth: 2,
    borderColor: "#000",
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.md,
    fontSize: 16,
    backgroundColor: "#fff",
    color: "#000",
  },

  createButton: {
    backgroundColor: colors.primary,
    width: "85%",
    paddingVertical: 25,
    paddingHorizontal: 25,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.darksecondary,
    alignItems: "center",
    alignSelf: 'center'
  },
  quantityBadge: {
    position: "absolute",
    bottom: -4,
    right: -6,
    backgroundColor: "#000",
    borderWidth: 2,
    borderColor: "#fff",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    transform: [{ scale: 1.1 }],
  },

  statusBox: {
    backgroundColor: "rgba(255, 255, 255, 0)",
    padding: 16,
    borderRadius: 12,
    width: "90%",             // keep it responsive
    maxWidth: 360,            // ensures React Native can measure it
    alignSelf: "center",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 2,
  },

  barContainer: {
    width: "100%",          // full width of status box
    height: 20,
    backgroundColor: "#ddd", // empty background color
    borderColor: "#000",
    borderWidth: 2,
    borderRadius: 10,
    marginTop: 8,
    overflow: "hidden",
    alignSelf: "center",    // ensures it's centered
  },
  healthFill: {
    height: "100%",
    backgroundColor: "#ff4d4d", // red for health
  },
  happinessFill: {
    height: "100%",
    backgroundColor: "#4dc3ff", // blue for happiness
  },
  statBarContainer: {
    width: 300,                 // fixed width for all bars
    height: 30,
    backgroundColor: "#fff",    // empty background
    borderColor: "#000",
    borderWidth: 2,
    borderRadius: 14,
    overflow: "hidden",
    justifyContent: "center",
  },

  statBarFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 12,
  },

  statBarOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

});
