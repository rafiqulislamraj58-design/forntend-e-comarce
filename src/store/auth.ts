import { create } from "zustand";
import { api, setAccessToken, unwrap } from "@/lib/api";
type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "customer" | "admin";
};
type State = {
  user: User | null;
  ready: boolean;
  loading: boolean;
  hydrate: () => Promise<void>;
  login: (v: any) => Promise<void>;
  register: (v: any) => Promise<void>;
  logout: () => Promise<void>;
};
export const useAuth = create<State>((set, get) => ({
  user: null,
  ready: false,
  loading: false,
  hydrate: async () => {
    try {
      const r = await api.post("/auth/refresh");
      setAccessToken(r.data?.data?.accessToken || null);
      const me = unwrap(await api.get("/auth/me"));
      set({ user: me.user || null });
    } catch {
      setAccessToken(null);
      set({ user: null });
    } finally {
      set({ ready: true });
    }
  },
  login: async (v) => {
    set({ loading: true });
    try {
      const d = unwrap(await api.post("/auth/login", v));
      setAccessToken(d.accessToken);
      set({ user: d.user });
    } finally {
      set({ loading: false });
    }
  },
  register: async (v) => {
    set({ loading: true });
    try {
      await api.post("/auth/register", v);
      await get().login({ email: v.email, password: v.password });
    } finally {
      set({ loading: false });
    }
  },
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      set({ user: null });
    }
  },
}));
