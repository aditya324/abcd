# Wispr Flow Clone

A product clone of [Wispr Flow](https://wisprflow.ai/features): voice dictation that cleans up speech as you talk — across apps.

## Features

### Speak
- **Speak into any app** — Notion, Gmail, Google Docs, WhatsApp, Cursor (each keeps its own text field)
- **Spells names right** — dictionary + context + fuzzy matching (e.g. Cheyene → Cheyenne)
- **100+ languages** — language picker in the Flow bar
- **Whisper** — quiet-space mode with softer listening + cleanup

### Refine (edits while you speak)
- Backtrack: “Let’s meet at 2… actually 3”
- Remove fillers: um / uh / pauses
- Numbered lists: “1. Apples 2. Bananas…”
- Auto punctuation + spoken marks: “comma”, “question mark”, “new line”

### Personalize
- Dictionary, snippets, writing styles
- Auto-learns name corrections
- Adapts tone per app (formal email → casual chat)

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

1. Click a feature chip (Backtrack, Names, Lists…) or use the mic
2. Switch apps — Flow keeps typing in the active field
3. Toggle **Whisper** / language in the Flow bar (`⌘/Ctrl + Shift + Space`)

## Note

This is a browser clone. True OS-wide injection into real desktop apps needs a native shell (Electron/Tauri).
