import { create } from "zustand";
import { api } from "../lib/api";
import { User } from "../types";

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  setSession: (user: User, token: string) => void;
  logout: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("token"),
  loading: false,
  async init() {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const { data } = await api.get("/auth/me");
      set({ user: data.user, token });
    } catch {
      localStorage.removeItem("token");
      set({ user: null, token: null });
    }
  },
  async login(email, password) {
    set({ loading: true });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      set({ user: data.user, token: data.token });
    } finally {
      set({ loading: false });
    }
  },
  async register(name, email, password, phone) {
    set({ loading: true });
    try {
      const { data } = await api.post("/auth/register", { name, email, password, phone });
      localStorage.setItem("token", data.token);
      set({ user: data.user, token: data.token });
    } finally {
      set({ loading: false });
    }
  },
  setSession(user, token) {
    localStorage.setItem("token", token);
    set({ user, token });
  },
  logout() {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },
}));
