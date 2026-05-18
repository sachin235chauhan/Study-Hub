import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "UniPYQ Hub",
  slug: "unipyq-hub",
  scheme: "unipyq",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  platforms: ["ios", "android", "web"],
  ios: { supportsTablet: true, bundleIdentifier: "com.unipyq.hub" },
  android: { package: "com.unipyq.hub" },
  web: { bundler: "metro" },
  plugins: ["expo-router"],
  extra: {
    // Set EXPO_PUBLIC_API_URL in Vercel / EAS to point at your deployed backend.
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000",
  },
};

export default config;
