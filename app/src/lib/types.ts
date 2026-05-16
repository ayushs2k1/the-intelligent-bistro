export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "Entrées" | "Plats" | "Desserts" | "Vins";
  image: string;
  sub?: string;
  tags?: string[];
  pairing?: string;
  sizes?: { label: string; priceDelta: number }[];
};

export type CartItem = {
  itemId: string;
  name: string;
  quantity: number;
  size?: string;
  unitPrice: number;
};

export type CartAction =
  | { type: "add_item"; itemId: string; quantity: number; size?: string }
  | { type: "remove_item"; itemId: string }
  | { type: "update_quantity"; itemId: string; quantity: number }
  | { type: "clear_cart" };

export type ChatMessage = { role: "user" | "assistant"; content: string };
