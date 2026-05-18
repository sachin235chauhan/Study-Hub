import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { useTheme } from "../../src/theme";
import { api } from "../../src/api/client";
import { useAuthStore } from "../../src/store/auth";
import type { AuthResponse } from "@shared/index";

export default function Login() {
  const t = useTheme();
  const signIn = useAuthStore((s) => s.signIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setBusy(true);
    try {
      const res = await api.post<AuthResponse>("/api/auth/login", { email, password });
      await signIn(res.token, res.user);
      router.replace("/(tabs)/browse");
    } catch (e) {
      Alert.alert("Login failed", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Text style={[styles.title, { color: t.text }]}>UniPYQ Hub</Text>
      <Text style={[styles.subtitle, { color: t.textMuted }]}>Sign in to continue</Text>

      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        placeholderTextColor={t.textMuted}
        value={email}
        onChangeText={setEmail}
        style={[styles.input, { borderColor: t.border, color: t.text, backgroundColor: t.card }]}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        placeholderTextColor={t.textMuted}
        value={password}
        onChangeText={setPassword}
        style={[styles.input, { borderColor: t.border, color: t.text, backgroundColor: t.card }]}
      />

      <Pressable
        onPress={onSubmit}
        disabled={busy}
        style={[styles.btn, { backgroundColor: t.primary, opacity: busy ? 0.6 : 1 }]}
      >
        <Text style={styles.btnText}>{busy ? "Signing in..." : "Sign in"}</Text>
      </Pressable>

      <Pressable onPress={() => router.push("/(auth)/register")}>
        <Text style={[styles.link, { color: t.primary }]}>Create an account</Text>
      </Pressable>

      <View style={{ height: 24 }} />
      <Text style={[styles.subtitle, { color: t.textMuted }]}>Or continue with</Text>
      <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
        <Pressable
          onPress={() => Alert.alert("Google", "Wire up Expo AuthSession + GOOGLE_CLIENT_ID")}
          style={[styles.oauth, { borderColor: t.border, backgroundColor: t.card }]}
        >
          <Text style={{ color: t.text }}>Google</Text>
        </Pressable>
        <Pressable
          onPress={() => Alert.alert("Phone OTP", "Wire up Firebase Phone Auth")}
          style={[styles.oauth, { borderColor: t.border, backgroundColor: t.card }]}
        >
          <Text style={{ color: t.text }}>Phone OTP</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: "700", marginTop: 32 },
  subtitle: { fontSize: 14, marginTop: 4, marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 12 },
  btn: { padding: 14, borderRadius: 10, alignItems: "center", marginTop: 4 },
  btnText: { color: "white", fontWeight: "600" },
  link: { textAlign: "center", marginTop: 16 },
  oauth: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, alignItems: "center" },
});
