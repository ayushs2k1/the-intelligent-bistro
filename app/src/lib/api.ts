import Constants from "expo-constants";
import { Platform } from "react-native";
import type { CartAction, CartItem, ChatMessage, MenuItem } from "./types";

function resolveBaseUrl(): string {
  const fromExtra = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl;
  let base = fromExtra ?? "http://localhost:4000";
  // When running on an Android emulator, localhost points at the device itself,
  // not the host machine. 10.0.2.2 is the AVD's loopback to the host.
  if (Platform.OS === "android" && /localhost|127\.0\.0\.1/.test(base)) {
    base = base.replace(/localhost|127\.0\.0\.1/, "10.0.2.2");
  }
  return base;
}

export const API_BASE = resolveBaseUrl();

export async function fetchMenu(): Promise<MenuItem[]> {
  const r = await fetch(`${API_BASE}/menu`);
  if (!r.ok) throw new Error(`menu fetch failed: ${r.status}`);
  const data = (await r.json()) as { menu: MenuItem[] };
  return data.menu;
}

export async function postChat(
  messages: ChatMessage[],
  cart: CartItem[],
): Promise<{ reply: string; actions: CartAction[] }> {
  const r = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, cart }),
  });
  if (!r.ok) throw new Error(`chat failed: ${r.status}`);
  return r.json();
}

