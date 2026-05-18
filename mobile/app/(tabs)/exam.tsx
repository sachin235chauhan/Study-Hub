import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Screen } from "../../src/components/Screen";
import { useTheme } from "../../src/theme";

const DEFAULT_DURATION_SEC = 60 * 60; // 1 hour mock test

export default function ExamMode() {
  const t = useTheme();
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_DURATION_SEC);
  const [answered, setAnswered] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <Screen>
      <Text style={[styles.heading, { color: t.text }]}>Exam Mode</Text>
      <Text style={{ color: t.textMuted, marginBottom: 16 }}>
        Practice a PYQ as a timed mock test. Pick a paper from Browse and tap Start.
      </Text>

      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
        <Text style={{ color: t.textMuted }}>Time remaining</Text>
        <Text style={[styles.timer, { color: t.text }]}>{mm}:{ss}</Text>
        <Text style={{ color: t.textMuted, marginTop: 12 }}>Questions answered: {answered}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
        <Pressable
          onPress={() => setRunning((v) => !v)}
          style={[styles.btn, { backgroundColor: running ? t.danger : t.primary }]}
        >
          <Text style={styles.btnText}>{running ? "Pause" : "Start"}</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setRunning(false);
            setSecondsLeft(DEFAULT_DURATION_SEC);
            setAnswered(0);
          }}
          style={[styles.btn, { backgroundColor: t.card, borderColor: t.border, borderWidth: 1 }]}
        >
          <Text style={[styles.btnText, { color: t.text }]}>Reset</Text>
        </Pressable>
        <Pressable
          onPress={() => setAnswered((n) => n + 1)}
          style={[styles.btn, { backgroundColor: t.card, borderColor: t.border, borderWidth: 1 }]}
        >
          <Text style={[styles.btnText, { color: t.text }]}>+1 Q</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: "700", marginVertical: 12 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1 },
  timer: { fontSize: 48, fontWeight: "700", marginTop: 8, fontVariant: ["tabular-nums"] },
  btn: { flex: 1, padding: 14, borderRadius: 10, alignItems: "center" },
  btnText: { color: "white", fontWeight: "600" },
});
