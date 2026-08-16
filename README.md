# Flow — Personal Voice Assistant

Mobile-first personal assistant with Wispr-style voice cleanup.
Shared core in `src/core` is ready to move into React Native / Expo later.

## Tabs

1. **Assistant** — talk/chat with Flow (voice or text)
2. **Dictate** — write into Notion / Gmail / Docs / WhatsApp / Cursor
3. **Memory** — dictionary, snippets, reminders, notes on-device

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 (phone-sized UI; works as PWA).

### Optional AI

Copy `.env.example` → `.env.local` and set:

```
OPENAI_API_KEY=sk-...
```

Without a key, Flow still works with on-device cleanup + local assistant replies.

## Mobile migration path

| Keep as-is | Replace on native |
|---|---|
| `src/core/*` refine, intents, prompts | — |
| Storage shapes / dictionary / snippets | AsyncStorage / SecureStore |
| `/api/assistant` contract | Same API or Edge Function |
| Web Speech hooks | Native speech / Whisper |
| `MobileShell` tabs | React Navigation screens |

Suggested next step: wrap with Capacitor or rebuild UI in Expo using `src/core`.
