# Wispr Flow Clone

A product clone of [Wispr Flow](https://wisprflow.ai/features): voice dictation that cleans up speech as you talk.

## Features (from Wispr’s feature set)

- **Speak** — mic dictation into Notes / Email / Chat / Code targets (Chrome Web Speech API)
- **Refine** — remove fillers, backtrack corrections, numbered lists, auto punctuation
- **Personalize** — dictionary, snippets, writing styles (stored locally)
- **Collaborate** — shared dictionary/snippets + usage dashboard panel
- **Build** — syntax-aware cleanup for code (camelCase, `@file.ts` tagging)

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

1. Click the mic in the Flow bar (or press `⌘/Ctrl + Shift + Space`)
2. Or click **Try demo speech** to see refine without a mic
3. Open Dictionary / Snippets / Styles / Team from the Flow bar

## Note

This is a browser clone for demo/learning. System-wide injection into other desktop apps requires a native app (Electron/Tauri), which this scaffold is ready to grow into.
