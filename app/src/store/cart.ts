import { create } from "zustand";
import type { CartAction, CartItem, MenuItem } from "../lib/types";

type CartState = {
  menu: MenuItem[];
  items: CartItem[];
  setMenu: (menu: MenuItem[]) => void;
  add: (item: MenuItem, opts?: { quantity?: number; size?: string }) => void;
  remove: (itemId: string, size?: string) => void;
  setQuantity: (itemId: string, quantity: number, size?: string) => void;
  clear: () => void;
  applyActions: (actions: CartAction[]) => void;
  total: () => number;
  count: () => number;
};

const sameLine = (a: CartItem, itemId: string, size?: string) =>
  a.itemId === itemId && (a.size ?? null) === (size ?? null);

export const useCart = create<CartState>((set, get) => ({
  menu: [],
  items: [],
  setMenu: (menu) => set({ menu }),
  add: (item, opts = {}) => {
    const quantity = Math.max(1, opts.quantity ?? 1);
    const size = opts.size;
    const sizeDelta =
      size && item.sizes ? item.sizes.find((s) => s.label === size)?.priceDelta ?? 0 : 0;
    const unitPrice = item.price + sizeDelta;
    set((state) => {
      const existing = state.items.find((c) => sameLine(c, item.id, size));
      if (existing) {
        return {
          items: state.items.map((c) =>
            sameLine(c, item.id, size) ? { ...c, quantity: c.quantity + quantity } : c,
          ),
        };
      }
      return {
        items: [
          ...state.items,
          { itemId: item.id, name: item.name, quantity, size, unitPrice },
        ],
      };
    });
  },
  remove: (itemId, size) =>
    set((state) => ({ items: state.items.filter((c) => !sameLine(c, itemId, size)) })),
  setQuantity: (itemId, quantity, size) =>
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((c) => !sameLine(c, itemId, size)) };
      }
      return {
        items: state.items.map((c) =>
          sameLine(c, itemId, size) ? { ...c, quantity } : c,
        ),
      };
    }),
  clear: () => set({ items: [] }),
  applyActions: (actions) => {
    const { menu } = get();
    for (const a of actions) {
      if (a.type === "clear_cart") {
        set({ items: [] });
      } else if (a.type === "add_item") {
        const item = menu.find((m) => m.id === a.itemId);
        if (!item) continue;
        get().add(item, { quantity: a.quantity, size: a.size });
      } else if (a.type === "remove_item") {
        set((state) => ({ items: state.items.filter((c) => c.itemId !== a.itemId) }));
      } else if (a.type === "update_quantity") {
        if (a.quantity === 0) {
          set((state) => ({ items: state.items.filter((c) => c.itemId !== a.itemId) }));
        } else {
          set((state) => ({
            items: state.items.map((c) =>
              c.itemId === a.itemId ? { ...c, quantity: a.quantity } : c,
            ),
          }));
        }
      }
    }
  },
  total: () => get().items.reduce((s, c) => s + c.unitPrice * c.quantity, 0),
  count: () => get().items.reduce((s, c) => s + c.quantity, 0),
}));
