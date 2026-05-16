import dotenv from "dotenv";
dotenv.config({ override: true });
import express from "express";
import cors from "cors";
import { z } from "zod";
import { MENU } from "./menu.js";
import { processChat } from "./chat.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/menu", (_req, res) => {
  res.json({ menu: MENU });
});

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      }),
    )
    .min(1),
  cart: z
    .array(
      z.object({
        itemId: z.string(),
        name: z.string(),
        quantity: z.number().int().min(1),
        size: z.string().optional(),
        unitPrice: z.number(),
      }),
    )
    .default([]),
});

app.post("/chat", async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    const result = await processChat(parsed.data.messages, parsed.data.cart);
    res.json(result);
  } catch (err) {
    console.error("/chat failed", err);
    res.status(500).json({ error: "chat_failed", message: String(err) });
  }
});

// Voice flow lives entirely on-device now: iOS Speech framework for STT,
// AVSpeechSynthesizer for TTS. No server proxy needed — the agent text just
// comes back through /chat above and the device speaks it.

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`🍽  Bistro backend listening on http://localhost:${port}`);
});
