import { useEffect, useRef, useState } from "react";
import { View, Text, FlatList, TextInput, Pressable, KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { io, Socket } from "socket.io-client";
import { Screen } from "../../src/components/Screen";
import { useTheme } from "../../src/theme";
import { api } from "../../src/api/client";
import { useAuthStore } from "../../src/store/auth";
import type { ChatMessage } from "@shared/index";

export default function ChatRoomScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const token = useAuthStore((s) => s.token);
  const me = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!id || !token) return;
    api.get<ChatMessage[]>(`/api/chat/rooms/${id}/messages`).then(setMessages).catch(() => setMessages([]));

    const socket = io(api.baseUrl, { auth: { token } });
    socketRef.current = socket;
    socket.emit("room:join", id);
    socket.on("message:new", (msg: ChatMessage) => {
      if (msg.roomId === id) setMessages((prev) => [...prev, msg]);
    });
    socket.on("message:update", (msg: ChatMessage) => {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? msg : m)));
    });
    return () => {
      socket.emit("room:leave", id);
      socket.disconnect();
    };
  }, [id, token]);

  function send() {
    const value = text.trim();
    if (!value || !socketRef.current || !id) return;
    socketRef.current.emit("message:send", { roomId: id, text: value });
    setText("");
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()}>
        <Text style={{ color: t.primary, marginBottom: 8 }}>{"\u2190 Rooms"}</Text>
      </Pressable>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ paddingVertical: 8, gap: 6 }}
          renderItem={({ item }) => {
            const isMe = item.senderId === me?.id;
            return (
              <View
                style={[
                  styles.bubble,
                  {
                    alignSelf: isMe ? "flex-end" : "flex-start",
                    backgroundColor: isMe ? t.primary : t.card,
                    borderColor: t.border,
                  },
                ]}
              >
                <Text style={{ color: isMe ? "white" : t.text }}>{item.text}</Text>
              </View>
            );
          }}
        />

        <View style={{ flexDirection: "row", gap: 8, paddingVertical: 8 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message"
            placeholderTextColor={t.textMuted}
            style={[styles.input, { borderColor: t.border, color: t.text, backgroundColor: t.card }]}
          />
          <Pressable onPress={send} style={[styles.send, { backgroundColor: t.primary }]}>
            <Text style={{ color: "white", fontWeight: "600" }}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: "80%", padding: 10, borderRadius: 12, borderWidth: 1 },
  input: { flex: 1, borderWidth: 1, borderRadius: 10, padding: 10 },
  send: { paddingHorizontal: 16, justifyContent: "center", borderRadius: 10 },
});
