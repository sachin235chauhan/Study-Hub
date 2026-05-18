import { useState } from "react";
import { Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { useTheme } from "../../src/theme";
import { api } from "../../src/api/client";
import { useAuthStore } from "../../src/store/auth";
import type { AuthResponse } from "@shared/index";

export default function Register() {
  const t = useTheme();
  const signIn = useAuthStore((s) => s.signIn);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setBusy(true);
    try {
      const res = await api.post<AuthResponse>("/api/auth/register", { name, email, password });
      await signIn(res.token, res.user);
      router.replace("/(tabs)/browse");
    } catch (e) {
      Alert.alert("Sign up failed", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Text style={[styles.title, { color: t.text }]}>Create account</Text>

      <TextInput
        placeholder="Name"
        placeholderTextColor={t.textMuted}
        value={name}
        onChangeText={setName}
        style={[styles.input, { borderColor: t.border, color: t.text, backgroundColor: t.card }]}
      />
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

      <Pressable onPress={onSubmit} disabled={busy} style={[styles.btn, { backgroundColor: t.primary, opacity: busy ? 0.6 : 1 }]}>
        <Text style={styles.btnText}>{busy ? "Creating..." : "Create account"}</Text>
      </Pressable>

      <Pressable onPress={() => router.back()}>
        <Text style={[styles.link, { color: t.primary }]}>Back to sign in</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: "700", marginTop: 32, marginBottom: 24 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 12 },
  btn: { padding: 14, borderRadius: 10, alignItems: "center", marginTop: 4 },
  btnText: { color: "white", fontWeight: "600" },
  link: { textAlign: "center", marginTop: 16 },
});
