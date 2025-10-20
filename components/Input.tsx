// /components/Input.tsx
import { typography } from "@/theme/typography";
import React from "react";
import { StyleSheet, TextInput, TextInputProps, View } from "react-native";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";

interface InputProps extends TextInputProps {
  icon?: React.ReactNode; // optional future icon support
}

export const Input: React.FC<InputProps> = ({ style, icon, ...rest }) => {
  return (
    <View style={styles.container}>
      {icon && <View style={styles.icon}>{icon}</View>}
      <TextInput
        placeholderTextColor="#7b6f6f"
        style={[styles.input, style]}
        {...rest}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#d2c5a1",
    paddingHorizontal: spacing.md,
    marginVertical: spacing.sm,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    height: 45,
    color: colors.textDark,
    fontFamily: typography.fontFamilies.stardewbasic,
    fontSize: typography.sizes.medium,
  },
});
