import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { useTheme } from "../../src/theme";
import { api } from "../../src/api/client";
import type { Bookmark, PYQ } from "@shared/index";

type Tab = "saved" | "history" | "recommended";

interface HistoryItem { pyq: PYQ; viewedAt: string }

export default function Saved() {
  const t = useTheme();
  const [tab, setTab] = useState<Tab>("saved");
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [recommended, setRecommended] = useState<PYQ[]>([]);

  useEffect(() => {
    api.get<Bookmark[]>("/api/bookmarks").then(setBookmarks).catch(() => setBookmarks([]));
    api.get<HistoryItem[]>("/api/bookmarks/history").then(setHistory).catch(() => setHistory([]));
    api.get<PYQ[]>("/api/recommendations").then(setRecommended).catch(() => setRecommended([]));
  }, []);

  const items: PYQ[] =
    tab === "saved"
      ? bookmarks.map((b) => b.pyq).filter(Boolean)
      : tab === "history"
      ? history.map((h) => h.pyq).filter(Boolean)
      : recommended;

  const tabs: { id: Tab; label: string }[] = [
    { id: "saved", label: "Saved" },
    { id: "history", label: "History" },
    { id: "recommended", label: "For you" },
  ];

  return (
    <Screen>
      <View style={{ flexDirection: "row", gap: 8, marginVertical: 12 }}>
        {tabs.map((x) => {
          const active = tab === x.id;
          return (
            <Pressable
              key={x.id}
              onPress={() => setTab(x.id)}
              style={[
                styles.chip,
                { backgroundColor: active ? t.primary : t.card, borderColor: active ? t.primary : t.border },
              ]}
            >
              <Text style={{ color: active ? "white" : t.text }}>{x.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={items}
        keyExtractor={(p) => p.id}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={
          <Text style={{ color: t.textMuted, textAlign: "center", marginTop: 32 }}>
            {tab === "saved" ? "No bookmarks yet." : tab === "history" ? "No recently viewed papers." : "No recommendations yet."}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/pyq/${item.id}`)}
            style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <Text style={[styles.title, { color: t.text }]} numberOfLines={2}>{item.title}</Text>
            <Text style={{ color: t.textMuted, marginTop: 4 }}>
              {item.course} · {item.branch} · Sem {item.semester} · {item.year}
            </Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  card: { padding: 14, borderRadius: 12, borderWidth: 1 },
  title: { fontSize: 16, fontWeight: "600" },
});
