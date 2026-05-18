import { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Screen } from "../../../src/components/Screen";
import { useTheme } from "../../../src/theme";
import { api } from "../../../src/api/client";

type Task = "important_questions" | "repeated_analysis" | "short_notes";

const TASKS: { id: Task; label: string }[] = [
  { id: "important_questions", label: "Important questions" },
  { id: "repeated_analysis", label: "Repeated analysis" },
  { id: "short_notes", label: "Short notes" },
];

export default function PyqAi() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [busyTask, setBusyTask] = useState<Task | null>(null);
  const [result, setResult] = useState<string>("");

  async function run(task: Task) {
    if (!id) return;
    setBusyTask(task);
    setResult("");
    try {
      const res = await api.post<{ result: string }>("/api/ai/analyze", { pyqIds: [id], task });
      setResult(res.result);
    } catch (e) {
      setResult((e as Error).message);
    } finally {
      setBusyTask(null);
    }
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()}>
        <Text style={{ color: t.primary, marginBottom: 8 }}>{"\u2190 Back"}</Text>
      </Pressable>
      <Text style={[styles.title, { color: t.text }]}>AI Study Assistant</Text>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 12 }}>
        {TASKS.map((task) => (
          <Pressable
            key={task.id}
            onPress={() => run(task.id)}
            disabled={busyTask !== null}
            style={[
              styles.chip,
              {
                backgroundColor: busyTask === task.id ? t.primary : t.card,
                borderColor: t.border,
              },
            ]}
          >
            <Text style={{ color: busyTask === task.id ? "white" : t.text }}>{task.label}</Text>
          </Pressable>
        ))}
      </View>

      {busyTask && <ActivityIndicator color={t.primary} />}

      <ScrollView style={[styles.output, { backgroundColor: t.card, borderColor: t.border }]}>
        <Text style={{ color: t.text }}>{result || "Pick a task above to generate insights."}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700" },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  output: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 8 },
});
