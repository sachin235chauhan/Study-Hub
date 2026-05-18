import { Text, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { useTheme } from "../../src/theme";
import { useAuthStore } from "../../src/store/auth";

export default function Profile() {
  const t = useTheme();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  async function onSignOut() {
    await signOut();
    router.replace("/(auth)/login");
  }

  return (
    <Screen>
      <Text style={[styles.heading, { color: t.text }]}>Profile</Text>
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
        <Text style={[styles.name, { color: t.text }]}>{user?.name ?? "Guest"}</Text>
        <Text style={{ color: t.textMuted }}>{user?.email}</Text>
        <Text style={{ color: t.textMuted, marginTop: 4 }}>Role: {user?.role}</Text>
      </View>

      <Pressable onPress={onSignOut} style={[styles.btn, { backgroundColor: t.danger }]}>
        <Text style={styles.btnText}>Sign out</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: "700", marginVertical: 12 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1 },
  name: { fontSize: 18, fontWeight: "600" },
  btn: { padding: 14, borderRadius: 10, alignItems: "center", marginTop: 16 },
  btnText: { color: "white", fontWeight: "600" },
});
