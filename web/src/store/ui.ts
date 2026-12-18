import { create } from "zustand";

export type Toast = { id: number; message: string; tone: "success" | "error" | "info" };
type UI = {
  cartOpen: boolean; menuOpen: boolean; searchOpen: boolean; toasts: Toast[];
  setCartOpen: (v: boolean) => void; setMenuOpen: (v: boolean) => void; setSearchOpen: (v: boolean) => void;
  toast: (message: string, tone?: Toast["tone"]) => void; dismiss: (id: number) => void;
};
let n = 0;
export const useUI = create<UI>((set, get) => ({
  cartOpen: false, menuOpen: false, searchOpen: false, toasts: [],
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  toast: (message, tone = "success") => {
    const id = ++n;
    set({ toasts: [...get().toasts, { id, message, tone }] });
    setTimeout(() => get().dismiss(id), 4200);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
