import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
type Item = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size?: string;
  color?: string;
  productId?: string;
};
type State = {
  items: Item[];
  add: (p: Item) => void;
  remove: (id: string) => void;
  qty: (id: string, n: number) => void;
  clear: () => void;
};
export const useCart = create<State>()(
  persist(
    (set) => ({
      items: [],
      add: (p) =>
        set((s) => ({
          items: [
            ...s.items.filter((i) => i.id !== p.id),
            ...(s.items.some((i) => i.id === p.id)
              ? [
                  {
                    ...p,
                    quantity:
                      (s.items.find((i) => i.id === p.id)?.quantity || 0) +
                      p.quantity,
                  },
                ]
              : [p]),
          ],
        })),
      remove: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      qty: (id, n) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id ? { ...i, quantity: Math.max(1, n) } : i,
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "moment-borka-bag",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
