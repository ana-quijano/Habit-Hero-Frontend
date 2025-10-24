// /components/Typography.tsx
import { spacing } from "@/theme/spacing";
import { textsizing } from "@/theme/textsizing";
import React from "react";
import { StyleSheet, Text, TextProps } from "react-native";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";
type TextVariant =
  | "header"
  | "subheader"
  | "body"
  | "caption"
  | "button"
  | "bodylarge"
  | "title";

interface TypographyProps extends TextProps {
  variant?: TextVariant;
  color?: string;
  bold?: boolean;
  size?: number;
  children: React.ReactNode;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = "body",
  color = colors.textDark,
  bold = false,
  size,
  children,
  style,
  ...rest
}) => {
  const variantStyle = styles[variant];
  const weight = bold
    ? typography.weights.bold
    : typography.weights.regular;

  return (
    <Text
      {...rest}
      style={[
        styles.base,
        variantStyle,
        { color, fontWeight: weight, fontSize: size ?? variantStyle.fontSize  },
        style,
      ]}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    fontFamily: typography.fontFamilies.stardewbasic,
  },
  header: {
    fontSize: typography.sizes.xlarge,
    fontFamily: typography.fontFamilies.stardewtitle,
  },
  subheader: {
    fontSize: typography.sizes.xlarge,
    fontFamily: typography.fontFamilies.stardewbasic,
  },
  body: {
    fontSize: typography.sizes.medium,
    fontFamily: typography.fontFamilies.stardewbasic,
  },
  bodylarge: {
    fontSize: typography.sizes.large,
    fontFamily: typography.fontFamilies.stardewbasic,
  },
  caption: {
    fontSize: typography.sizes.small,
    color: colors.textDark,
    opacity: 0.7,
    fontFamily: typography.fontFamilies.stardewbasic,
  },
  button: {
    fontSize: typography.sizes.medium,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontFamily: typography.fontFamilies.stardewbasic,
  },
  title: {
    textAlign: "center",
    color: colors.primary,
    fontSize: textsizing.xxl,
    marginBottom: spacing.xxl,
    fontFamily: typography.fontFamilies.stardewtitle,
    fontWeight: typography.weights.bold,
  }
});
