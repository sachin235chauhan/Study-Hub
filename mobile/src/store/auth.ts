import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { User } from "@shared/index";

interface AuthState {
  token: string | null;
  user: User | null;
  hydrate: () => Promise<void>;
  signIn: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
}

const STORAGE_KEY = "unipyq.auth";

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrate: async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { token: string; user: User };
      set({ token: parsed.token, user: parsed.user });
    }
  },
  signIn: async (token, user) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
    set({ token, user });
  },
  signOut: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ token: null, user: null });
  },
}));
