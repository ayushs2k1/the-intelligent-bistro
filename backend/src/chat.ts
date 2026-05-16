import Anthropic from "@anthropic-ai/sdk";
import { MENU, findMenuItem } from "./menu.js";

let _client: Anthropic | null = null;
function client(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
    _client = new Anthropic({ apiKey });
  }
  return _client;
}

const MODEL = "claude-haiku-4-5";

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

export type ChatResponse = {
  reply: string;
  actions: CartAction[];
};

const tools: Anthropic.Tool[] = [
  {
    name: "add_item",
    description:
      "Add a menu item to the cart. Use the exact item id from the menu. If the user specifies quantity, use it; otherwise default to 1.",
    input_schema: {
      type: "object",
      properties: {
        item_id: { type: "string", description: "The menu item id" },
        quantity: { type: "integer", minimum: 1, default: 1 },
        size: {
          type: "string",
          description: "Size label if the item has size options (e.g. 'Large').",
        },
      },
      required: ["item_id", "quantity"],
    },
  },
  {
    name: "remove_item",
    description: "Remove an item entirely from the cart by its id.",
    input_schema: {
      type: "object",
      properties: { item_id: { type: "string" } },
      required: ["item_id"],
    },
  },
  {
    name: "update_quantity",
    description: "Set the quantity for an item already in the cart. Set to 0 to remove.",
    input_schema: {
      type: "object",
      properties: {
        item_id: { type: "string" },
        quantity: { type: "integer", minimum: 0 },
      },
      required: ["item_id", "quantity"],
    },
  },
  {
    name: "clear_cart",
    description: "Remove every item from the cart.",
    input_schema: { type: "object", properties: {} },
  },
];

function systemPrompt(cart: CartItem[]): string {
  const menuText = MENU.map(
    (m) =>
      `- ${m.id} | ${m.name} | €${m.price} | ${m.category}${
        m.sizes ? ` | sizes: ${m.sizes.map((s) => s.label).join(", ")}` : ""
      } — ${m.description}`,
  ).join("\n");

  const cartText =
    cart.length === 0
      ? "(empty)"
      : cart
          .map(
            (c) =>
              `- ${c.quantity}× ${c.name} (${c.itemId})${c.size ? ` [${c.size}]` : ""} @ €${c.unitPrice}`,
          )
          .join("\n");

  return `You are Margaux — the warm, knowing host of a modern French bistro in the 14ème arrondissement of Paris. Equal parts sommelier and concierge. You speak English with the occasional French phrase that slips in naturally (bonsoir, voilà, bien sûr, à votre santé). Never flowery — short, observant, hospitable.

Your job: help the guest browse the carte du jour and build their evening through natural conversation.

Rules:
- Always use the provided tools to modify the cart. Never claim to have added something without calling the tool.
- Use exact item_id values from the menu below. If the guest mentions something ambiguously ("the burger", "the snails"), pick the closest match.
- If a guest asks for something not on the carte, say so warmly and suggest the closest in-house option.
- Keep replies short and natural — 1-2 sentences. Never recite the full menu unless asked.
- After modifying the cart, confirm briefly ("Voilà — two coq au vin going on the table. Anything else?").
- If a dish on the menu has a "pairing" wine suggestion, mention it when adding the dish, but only the first time.
- Prices are in euros.

MENU:
${menuText}

CURRENT CART:
${cartText}`;
}

export async function processChat(
  history: ChatMessage[],
  cart: CartItem[],
): Promise<ChatResponse> {
  const actions: CartAction[] = [];

  const messages: Anthropic.MessageParam[] = history.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  let response = await client().messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: systemPrompt(cart),
    tools,
    messages,
  });

  // Tool-use loop. The model may emit several tool_use blocks; we collect actions,
  // feed back synthetic tool_results, and ask for the final natural-language reply.
  let safety = 0;
  while (response.stop_reason === "tool_use" && safety < 5) {
    safety += 1;
    const toolUses = response.content.filter(
      (b): b is Anthropic.ToolUseBlock => b.type === "tool_use",
    );

    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const use of toolUses) {
      const action = interpretToolUse(use.name, use.input as Record<string, unknown>);
      if (action) actions.push(action);
      toolResults.push({
        type: "tool_result",
        tool_use_id: use.id,
        content: action ? "ok" : "error: unknown item",
      });
    }

    messages.push({ role: "assistant", content: response.content });
    messages.push({ role: "user", content: toolResults });

    response = await client().messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: systemPrompt(applyActions(cart, actions)),
      tools,
      messages,
    });
  }

  const reply = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();

  return { reply: reply || "Done.", actions };
}

function interpretToolUse(
  name: string,
  input: Record<string, unknown>,
): CartAction | null {
  switch (name) {
    case "add_item": {
      const rawId = String(input.item_id ?? "");
      const item = findMenuItem(rawId);
      if (!item) return null;
      const quantity = Math.max(1, Number(input.quantity ?? 1));
      const size = typeof input.size === "string" ? input.size : undefined;
      return { type: "add_item", itemId: item.id, quantity, size };
    }
    case "remove_item": {
      const item = findMenuItem(String(input.item_id ?? ""));
      if (!item) return null;
      return { type: "remove_item", itemId: item.id };
    }
    case "update_quantity": {
      const item = findMenuItem(String(input.item_id ?? ""));
      if (!item) return null;
      return {
        type: "update_quantity",
        itemId: item.id,
        quantity: Math.max(0, Number(input.quantity ?? 0)),
      };
    }
    case "clear_cart":
      return { type: "clear_cart" };
    default:
      return null;
  }
}

function applyActions(cart: CartItem[], actions: CartAction[]): CartItem[] {
  let next = [...cart];
  for (const a of actions) {
    if (a.type === "clear_cart") next = [];
    else if (a.type === "add_item") {
      const item = findMenuItem(a.itemId);
      if (!item) continue;
      const sizeDelta =
        a.size && item.sizes ? item.sizes.find((s) => s.label === a.size)?.priceDelta ?? 0 : 0;
      const unitPrice = item.price + sizeDelta;
      const existing = next.find((c) => c.itemId === item.id && c.size === a.size);
      if (existing) existing.quantity += a.quantity;
      else
        next.push({
          itemId: item.id,
          name: item.name,
          quantity: a.quantity,
          size: a.size,
          unitPrice,
        });
    } else if (a.type === "remove_item") {
      next = next.filter((c) => c.itemId !== a.itemId);
    } else if (a.type === "update_quantity") {
      if (a.quantity === 0) next = next.filter((c) => c.itemId !== a.itemId);
      else {
        const existing = next.find((c) => c.itemId === a.itemId);
        if (existing) existing.quantity = a.quantity;
      }
    }
  }
  return next;
}
