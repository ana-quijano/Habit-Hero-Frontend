// /components/Button.tsx
import React from "react";
import { StyleSheet, Text, TextStyle, TouchableOpacity, ViewStyle } from "react-native";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

type ButtonVariant = "primary" | "secondary" | "outline";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = "primary",
  style,
  textStyle,
  disabled = false,
}) => {
  const buttonStyle = [
    styles.base,
    variant === "primary" && styles.primary,
    variant === "secondary" && styles.secondary,
    variant === "outline" && styles.outline,
    disabled && styles.disabled,
    style,
  ];

  const labelStyle = [
    styles.label,
    variant === "outline" && { color: colors.primary },
    disabled && { color: "#999" },
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={disabled}
    >
      <Text
        //style={styles.label}
        adjustsFontSizeToFit
        ellipsizeMode="tail"
        style={labelStyle}
        numberOfLines={1}
        minimumFontScale={0.6}
      >
        {label}
      </Text>

    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.secondary,
  },
  outline: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: "transparent",
  },
  disabled: {
    backgroundColor: "#ddd",
  },
  label: {
    fontFamily: typography.fontFamilies.stardewbasic,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.xlarge,
    color: colors.textDark,
  },
});
