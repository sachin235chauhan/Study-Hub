import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Platform } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { WebView } from "react-native-webview";
import { Screen } from "../../../src/components/Screen";
import { useTheme } from "../../../src/theme";
import { api } from "../../../src/api/client";
import type { PYQ } from "@shared/index";

export default function PyqViewer() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pyq, setPyq] = useState<PYQ | null>(null);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get<PYQ>(`/api/pyqs/${id}`).then(setPyq).catch(() => setPyq(null));
    // Record view (best effort) so it shows up in History + powers recommendations.
    api.post("/api/bookmarks/history", { pyqId: id }).catch(() => undefined);
  }, [id]);

  async function toggleBookmark() {
    if (!pyq) return;
    try {
      const res = await api.post<{ bookmarked: boolean }>("/api/bookmarks/toggle", { pyqId: pyq.id });
      setBookmarked(res.bookmarked);
    } catch {
      // ignore
    }
  }

  if (!pyq) {
    return (
      <Screen>
        <ActivityIndicator color={t.primary} style={{ marginTop: 32 }} />
      </Screen>
    );
  }

  const fileUrl = pyq.fileUrl.startsWith("http") ? pyq.fileUrl : `${api.baseUrl}${pyq.fileUrl}`;
  // For non-PDF formats, route through Office viewer for inline preview.
  const isPdf = pyq.fileType === "pdf";
  const previewUrl = isPdf
    ? fileUrl
    : `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(fileUrl)}`;

  async function onDownload() {
    try {
      await api.post(`/api/pyqs/${pyq!.id}/download`);
      if (Platform.OS === "web") window.open(fileUrl, "_blank");
    } catch {
      // ignore
    }
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()}>
        <Text style={{ color: t.primary, marginBottom: 8 }}>{"\u2190 Back"}</Text>
      </Pressable>

      <Text style={[styles.title, { color: t.text }]}>{pyq.title}</Text>
      <Text style={{ color: t.textMuted, marginBottom: 12 }}>
        {pyq.course} · {pyq.branch} · Sem {pyq.semester} · {pyq.year}
      </Text>

      <View style={[styles.viewer, { borderColor: t.border, backgroundColor: t.card }]}>
        <WebView source={{ uri: previewUrl }} style={{ flex: 1 }} />
      </View>

      <View style={{ flexDirection: "row", gap: 12, marginTop: 12 }}>
        <Pressable onPress={onDownload} style={[styles.btn, { backgroundColor: t.primary }]}>
          <Text style={styles.btnText}>Download</Text>
        </Pressable>
        <Pressable
          onPress={toggleBookmark}
          style={[styles.btn, { backgroundColor: t.card, borderColor: t.border, borderWidth: 1 }]}
        >
          <Text style={[styles.btnText, { color: t.text }]}>{bookmarked ? "Saved" : "Save"}</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push(`/pyq/${pyq.id}/ai`)}
          style={[styles.btn, { backgroundColor: t.card, borderColor: t.border, borderWidth: 1 }]}
        >
          <Text style={[styles.btnText, { color: t.text }]}>AI Insights</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: "700" },
  viewer: { flex: 1, borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  btn: { flex: 1, padding: 14, borderRadius: 10, alignItems: "center" },
  btnText: { color: "white", fontWeight: "600" },
});
