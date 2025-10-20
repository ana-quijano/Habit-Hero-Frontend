// /theme/typography.ts
import { TextStyle } from "react-native";

export const typography = {
  fontFamilies: {
    stardewbasic: "PressStart2P_400Regular",
    stardewtitle:"PressStart2P_400Regular",
    fontFamilyRegular: "System",
    fontFamilyBold: "System",
  },
  sizes: {
    small: 10,
    medium: 12,
    large: 16,
    xlarge: 20,
  },
  weights: {
    regular: "400" as TextStyle["fontWeight"],
    bold: "700" as TextStyle["fontWeight"],
  },
};
