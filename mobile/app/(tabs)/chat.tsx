import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { useTheme } from "../../src/theme";
import { api } from "../../src/api/client";
import type { ChatRoom } from "@shared/index";

export default function ChatList() {
  const t = useTheme();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);

  useEffect(() => {
    api.get<ChatRoom[]>("/api/chat/rooms").then(setRooms).catch(() => setRooms([]));
  }, []);

  return (
    <Screen>
      <Text style={[styles.heading, { color: t.text }]}>Discussion rooms</Text>
      <FlatList
        data={rooms}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={
          <Text style={{ color: t.textMuted, textAlign: "center", marginTop: 32 }}>
            No rooms yet. Create or join one to start chatting.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/chat/${item.id}`)}
            style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <Text style={[styles.title, { color: t.text }]}>{item.name}</Text>
            <Text style={{ color: t.textMuted, marginTop: 2 }}>
              {item.scope} {item.subject ? `· ${item.subject}` : ""}
            </Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: "700", marginVertical: 12 },
  card: { padding: 14, borderRadius: 12, borderWidth: 1 },
  title: { fontSize: 16, fontWeight: "600" },
});
