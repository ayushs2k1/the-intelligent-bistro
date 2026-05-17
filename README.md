# The Intelligent Bistro · Margaux

A high-fidelity iOS ordering experience for a fictional Paris bistro, driven by an AI host named **Margaux**. Type or talk; she parses your order into structured cart actions and replies in character.

## Screens

| Carte du jour | Margaux — "surprise me" | Your table |
|:-:|:-:|:-:|
| <img src="docs/screenshots/01-carte.png" width="240" alt="Menu — carte du jour"/> | <img src="docs/screenshots/02-margaux-surprise.png" width="240" alt="Margaux suggesting a 3-course evening"/> | <img src="docs/screenshots/03-cart-four.png" width="240" alt="Cart with four items at €82.50"/> |
| Editorial menu with category chips, search, and chef's-pick ribbons. | Margaux composes a full evening — escargots, coq au vin, Pinot Noir, tarte tatin — in one reply. | Quantity steppers, line totals, service compris, italic euro total. |

| Add by intent | Cart updates live |
|:-:|:-:|
| <img src="docs/screenshots/04-margaux-followup.png" width="240" alt="Adding French onion soup and a glass of Pinot Noir"/> | <img src="docs/screenshots/05-cart-updated.png" width="240" alt="Updated cart with onion soup and two glasses of Pinot Noir"/> |
| "Please add one French onion soup and Pinot Noir." → Margaux confirms with a pairing note. A follow-up ("Add another glass of Pinot Noir please") increments the line, not duplicates it. | The cart reflects each tool call in real time — same `applyActions` reducer the UI uses. |

## Stack

| Layer | Tool |
|---|---|
| App | Expo (React Native), NativeWind v4, Zustand, `expo-speech-recognition`, `expo-speech` |
| Backend | Node + Express + TypeScript |
| AI | Anthropic Claude (`claude-haiku-4-5`) with tool use |
| Voice | iOS Speech framework (STT) + AVSpeechSynthesizer (TTS) — fully on-device |
| Design | Bone/cream/bordeaux/cognac palette · Instrument Serif + Geist |

```
┌──────────── app/ (Expo) ────────────┐         ┌────── backend/ (Node) ──────┐
│  Carte  ·  Margaux  ·  Table        │         │                             │
│                                      │         │  GET  /menu                 │
│   ┌────────────────────────────┐    │         │  POST /chat → Claude tools  │
│   │  Voice                     │    │  HTTP   │                             │
│   │   • iOS Speech (STT)       │────┼────────▶│                             │
│   │   • AVSpeech (TTS)         │    │         │                             │
│   └────────────────────────────┘    │         │                             │
│                                      │         │                             │
│  Zustand cart ◀── applyActions ──────┘         │                             │
└──────────────────────────────────────┘         └─────────────────────────────┘
```

## Repository layout

```
backend/
  src/
    index.ts   Express server (/menu, /chat)
    menu.ts    Margaux's carte du jour (11 items)
    chat.ts    Claude tool-use loop + Margaux's system prompt
app/
  App.tsx                Root: fonts, theme, tab navigator
  src/
    components/          Icons, ChatBubble, CartItemRow, MenuItemCard, TypingDots, Margaux atoms
    screens/             MenuScreen, ChatScreen, CartScreen
    lib/                 api.ts, types.ts
    store/cart.ts        Zustand cart store with applyActions reducer
README.md
```

## Prerequisites

- Node 20+
- Xcode 16+ with iOS Simulator or a physical iPhone (iOS 16+, developer mode enabled)
- An Anthropic API key

## 1 · Backend

```bash
cd backend
npm install
cp .env.example .env       # then paste your ANTHROPIC_API_KEY
npm run dev                # → 🍽  Bistro backend listening on http://localhost:4000
```

`.env`:
```
ANTHROPIC_API_KEY=sk-ant-...
PORT=4000
```

Sanity:
```bash
curl -s localhost:4000/menu | jq '.menu | length'   # 11
curl -s -X POST localhost:4000/chat \
  -H 'content-type: application/json' \
  -d '{"messages":[{"role":"user","content":"two beef bourguignons and a glass of pinot noir"}],"cart":[]}'
```

## 2 · App

The app runs on a custom dev client (not Expo Go) because of `expo-speech-recognition`'s native module.

```bash
cd app
npm install --legacy-peer-deps
# Point app.json `extra.apiBaseUrl` at the LAN IP of your Mac
# (the iPhone needs to reach the backend over Wi-Fi)
npx expo prebuild --clean
npm run ios -- --device     # plug in your iPhone first
```

First run on a physical device:
1. Open `app/ios/TheIntelligentBistro.xcworkspace` in Xcode.
2. Select the target → Signing & Capabilities → Team: your Personal Apple ID.
3. Plug iPhone in (developer mode on, Trust dialog accepted).
4. Press ▶︎ in Xcode once so it registers the device with your team — after that, `npm run ios -- --device` works straight from the CLI.
5. On the phone: Settings → General → VPN & Device Management → trust your developer certificate.

For subsequent launches, just `npm start` keeps Metro running and the app reloads JS changes.

## How the AI ordering works

Both **text** and **voice** paths terminate at the same `/chat` endpoint:

```
User text or transcript
        │
        ▼
POST /chat { messages, cart }
        │
        ▼
Claude (claude-haiku-4-5) + tool definitions:
        • add_item({ item_id, quantity, size? })
        • remove_item({ item_id })
        • update_quantity({ item_id, quantity })
        • clear_cart()
        │
        ▼
Tool-use loop: every tool_use block is collected as a CartAction
and acknowledged with a synthetic tool_result, until Claude emits
the final natural-language reply.
        │
        ▼
{ reply: string, actions: CartAction[] }
        │
        ▼
App applies actions through the same Zustand reducer the UI uses,
then iOS AVSpeechSynthesizer speaks the reply.
```

`backend/src/chat.ts` owns the tool schema, system prompt, and the loop. `app/src/store/cart.ts:applyActions` is the one place mutations land — so the AI and the UI can't drift.

## Why on-device voice (not ElevenLabs / WebRTC)

An earlier iteration used ElevenLabs Conversational AI for a true real-time agent over LiveKit / WebRTC. On iOS 26 the LiveKit native module had a reproducible `NegotiationError: negotiation timed out` mid-session that we couldn't work around without an upstream fix. Pivoted to push-to-talk over the native iOS Speech framework and AVSpeechSynthesizer — same Claude brain, fully on-device audio I/O, no native-WebRTC dependency. Trade-off: not fully duplex, but reliable.

## Caveats

- The bundle ID is `com.bistroviridien.app`; change it in `app.json` if you sign with a different team.
- Tax/service is hard-coded at 10% in `app/src/screens/CartScreen.tsx`.
- The agent's menu is hard-coded in `backend/src/chat.ts`'s system prompt. To go dynamic, swap in a `get_menu` tool that hits `GET /menu`.
- Built with [Claude Code](https://www.anthropic.com/claude-code).
