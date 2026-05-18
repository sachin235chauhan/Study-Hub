import { useColorScheme } from "react-native";

export interface Theme {
  bg: string;
  card: string;
  text: string;
  textMuted: string;
  primary: string;
  border: string;
  danger: string;
}

const light: Theme = {
  bg: "#F7F8FA",
  card: "#FFFFFF",
  text: "#0E1116",
  textMuted: "#5B6470",
  primary: "#3B82F6",
  border: "#E5E7EB",
  danger: "#EF4444",
};

const dark: Theme = {
  bg: "#0B0F14",
  card: "#141A22",
  text: "#F5F7FA",
  textMuted: "#9AA4B2",
  primary: "#60A5FA",
  border: "#1F2630",
  danger: "#F87171",
};

export function useTheme(): Theme {
  return useColorScheme() === "dark" ? dark : light;
}
