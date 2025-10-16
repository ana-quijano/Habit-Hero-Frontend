// /components/Typography.tsx
import React from "react";
import { StyleSheet, Text, TextProps } from "react-native";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

type TextVariant =
  | "header"
  | "subheader"
  | "body"
  | "caption"
  | "button";

interface TypographyProps extends TextProps {
  variant?: TextVariant;
  color?: string;
  bold?: boolean;
  children: React.ReactNode;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = "body",
  color = colors.textDark,
  bold = false,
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
        { color, fontWeight: weight },
        style,
      ]}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    fontFamily: typography.fontFamilies.stardew,
  },
  header: {
    fontSize: typography.sizes.xlarge,
    fontFamily: typography.fontFamilies.stardew,
  },
  subheader: {
    fontSize: typography.sizes.large,
    fontFamily: typography.fontFamilies.stardew,
  },
  body: {
    fontSize: typography.sizes.medium,
    fontFamily: typography.fontFamilies.stardew,
  },
  caption: {
    fontSize: typography.sizes.small,
    color: colors.textDark,
    opacity: 0.7,
    fontFamily: typography.fontFamilies.stardew,
  },
  button: {
    fontSize: typography.sizes.medium,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontFamily: typography.fontFamilies.stardew,
  },
});
