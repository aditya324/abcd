# Flow

Simple voice assistant: **Talk → Flow writes → Open the real app.**

## How it works

1. Tap **Speak** (or type)
2. Flow cleans up your words into a draft
3. Tap **Open Gmail / Notion / Docs / WhatsApp**
   - **Gmail** & **WhatsApp**: opens with text filled in
   - **Notion** & **Google Docs**: opens a new page/doc; draft is copied — paste with ⌘/Ctrl + V

> Browsers can’t type into other apps the way a desktop Wispr app can. Opening + prefilling/clipboard is the web way. Full “type anywhere” comes with the native mobile/desktop app.

## Run

```bash
npm install
npm run dev
```

Optional AI: set `OPENAI_API_KEY` in `.env`.
