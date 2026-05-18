import { useEffect, useMemo, useState } from "react";
import { View, Text, FlatList, TextInput, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { useTheme } from "../../src/theme";
import { api } from "../../src/api/client";
import type { PYQ, University } from "@shared/index";

interface PyqList {
  items: PYQ[];
  total: number;
  page: number;
  limit: number;
}

export default function Browse() {
  const t = useTheme();
  const [universities, setUniversities] = useState<University[]>([]);
  const [universityId, setUniversityId] = useState<string | undefined>();
  const [q, setQ] = useState("");
  const [data, setData] = useState<PyqList | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get<University[]>("/api/universities").then(setUniversities).catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (universityId) params.set("universityId", universityId);
    if (q) params.set("q", q);
    api
      .get<PyqList>(`/api/pyqs?${params.toString()}`)
      .then(setData)
      .catch(() => setData({ items: [], total: 0, page: 1, limit: 20 }))
      .finally(() => setLoading(false));
  }, [universityId, q]);

  const filterChips = useMemo(
    () => [{ id: undefined, name: "All" }, ...universities.map((u) => ({ id: u.id, name: u.shortCode }))],
    [universities]
  );

  return (
    <Screen>
      <TextInput
        placeholder="Search PYQs (subject, topic, year)"
        placeholderTextColor={t.textMuted}
        value={q}
        onChangeText={setQ}
        style={[styles.search, { borderColor: t.border, color: t.text, backgroundColor: t.card }]}
      />

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingVertical: 8 }}
        data={filterChips}
        keyExtractor={(item) => item.id ?? "all"}
        renderItem={({ item }) => {
          const active = universityId === item.id;
          return (
            <Pressable
              onPress={() => setUniversityId(item.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? t.primary : t.card,
                  borderColor: active ? t.primary : t.border,
                },
              ]}
            >
              <Text style={{ color: active ? "white" : t.text }}>{item.name}</Text>
            </Pressable>
          );
        }}
      />

      {loading ? (
        <ActivityIndicator color={t.primary} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={data?.items ?? []}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          ListEmptyComponent={
            <Text style={{ color: t.textMuted, textAlign: "center", marginTop: 32 }}>
              No PYQs yet. Ask an admin to upload some.
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/pyq/${item.id}`)}
              style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
            >
              <Text style={[styles.cardTitle, { color: t.text }]} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={{ color: t.textMuted, marginTop: 4 }}>
                {item.course} · {item.branch} · Sem {item.semester} · {item.year}
              </Text>
              <Text style={{ color: t.textMuted, marginTop: 4 }}>
                ⭐ {item.averageRating.toFixed(1)} ({item.ratingsCount}) · ⬇ {item.downloads}
              </Text>
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { borderWidth: 1, borderRadius: 10, padding: 12, marginTop: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  card: { padding: 14, borderRadius: 12, borderWidth: 1 },
  cardTitle: { fontSize: 16, fontWeight: "600" },
});
