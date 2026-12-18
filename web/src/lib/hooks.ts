"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "./api";
import type { CartView, User } from "./types";
import { useUI } from "@/store/ui";

export function useAuth() {
  const q = useQuery({ queryKey: ["me"], queryFn: () => api.get<{ user: User | null }>("/auth/me"), staleTime: 60_000, retry: false });
  return { user: q.data?.user ?? null, loading: q.isLoading, refetch: q.refetch };
}

export function useCart() {
  const qc = useQueryClient();
  const toast = useUI((s) => s.toast);
  const setCartOpen = useUI((s) => s.setCartOpen);
  const query = useQuery({ queryKey: ["cart"], queryFn: () => api.get<CartView>("/cart"), staleTime: 15_000 });
  const set = (data: CartView) => qc.setQueryData(["cart"], data);
  const onError = (e: unknown) => toast(errorMessage(e), "error");

  const add = useMutation({ mutationFn: (v: { productId: string; sku: string; qty?: number }) => api.post<CartView>("/cart/items", v), onSuccess: (d) => { set(d); setCartOpen(true); }, onError });
  const update = useMutation({ mutationFn: (v: { itemId: string; qty: number }) => api.patch<CartView>(`/cart/items/${v.itemId}`, { qty: v.qty }), onSuccess: set, onError });
  const remove = useMutation({ mutationFn: (itemId: string) => api.del<CartView>(`/cart/items/${itemId}`), onSuccess: set, onError });
  const applyCoupon = useMutation({ mutationFn: (code: string) => api.post<CartView>("/cart/coupon", { code }), onSuccess: (d) => { set(d); toast("Coupon applied"); }, onError });
  const removeCoupon = useMutation({ mutationFn: () => api.del<CartView>("/cart/coupon"), onSuccess: set, onError });
  return { cart: query.data, loading: query.isLoading, add, update, remove, applyCoupon, removeCoupon };
}

export function useContent<T = any>(slug: string) {
  return useQuery({ queryKey: ["content", slug], queryFn: () => api.get<{ slug: string; title?: string; body?: string; data?: T }>(`/content/${slug}`), staleTime: 5 * 60_000, retry: false });
}
