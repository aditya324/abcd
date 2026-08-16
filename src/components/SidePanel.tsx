"use client";

import { useState, type FormEvent } from "react";
import { useFlow } from "./FlowProvider";
import type { WritingStyle } from "@/lib/storage";

export type PanelId =
  | "dictionary"
  | "snippets"
  | "styles"
  | "team"
  | "settings"
  | null;

type SidePanelProps = {
  panel: PanelId;
  onClose: () => void;
};

export function SidePanel({ panel, onClose }: SidePanelProps) {
  if (!panel) return null;

  return (
    <aside className="fixed inset-y-0 right-0 z-[60] flex w-full max-w-md flex-col border-l-2 border-vast bg-lumen shadow-[-20px_0_60px_rgba(26,26,26,0.12)]">
      <div className="flex items-center justify-between border-b border-vast/10 px-5 py-4">
        <h2 className="heading-display text-3xl capitalize">{panel}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border-2 border-vast px-3 py-1 font-body text-sm font-semibold"
        >
          Close
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5">
        {panel === "dictionary" && <DictionaryPanel />}
        {panel === "snippets" && <SnippetsPanel />}
        {panel === "styles" && <StylesPanel />}
        {panel === "team" && <TeamPanel />}
        {panel === "settings" && <SettingsPanel />}
      </div>
    </aside>
  );
}

function DictionaryPanel() {
  const { dictionary, addDictionaryEntry, removeDictionaryEntry } = useFlow();
  const [word, setWord] = useState("");
  const [replacement, setReplacement] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    addDictionaryEntry(word, replacement || undefined);
    setWord("");
    setReplacement("");
  }

  return (
    <div className="space-y-5">
      <p className="font-body text-sm text-vast/70">
        Flow learns your words as you go. Add industry terms or unique spellings
        manually.
      </p>
      <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border-2 border-vast/10 bg-dawn/30 p-4">
        <input
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="Word or name"
          className="w-full rounded-xl border-2 border-vast/15 bg-lumen px-3 py-2 font-body outline-none focus:border-vast"
        />
        <input
          value={replacement}
          onChange={(e) => setReplacement(e.target.value)}
          placeholder="Preferred spelling (optional)"
          className="w-full rounded-xl border-2 border-vast/15 bg-lumen px-3 py-2 font-body outline-none focus:border-vast"
        />
        <button type="submit" className="btn-dark w-full !py-3">
          Add to dictionary
        </button>
      </form>
      <ul className="space-y-2">
        {dictionary.map((entry) => (
          <li
            key={entry.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-vast/10 px-3 py-2"
          >
            <div>
              <p className="font-body text-sm font-semibold">
                {entry.word}
                {entry.replacement ? ` → ${entry.replacement}` : ""}
              </p>
                  <div className="mt-0.5 flex flex-wrap gap-2">
                {entry.shared && (
                  <p className="font-body text-xs text-fathom">Shared with team</p>
                )}
                {entry.learned && (
                  <p className="font-body text-xs text-glow">Learned automatically</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => removeDictionaryEntry(entry.id)}
              className="font-body text-xs font-semibold text-vast/50 hover:text-pulse"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SnippetsPanel() {
  const { snippets, addSnippet, removeSnippet } = useFlow();
  const [cue, setCue] = useState("");
  const [expansion, setExpansion] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    addSnippet(cue, expansion);
    setCue("");
    setExpansion("");
  }

  return (
    <div className="space-y-5">
      <p className="font-body text-sm text-vast/70">
        Create voice shortcuts. Speak the cue, and Flow pastes the full formatted
        text.
      </p>
      <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border-2 border-vast/10 bg-dawn/30 p-4">
        <input
          value={cue}
          onChange={(e) => setCue(e.target.value)}
          placeholder='Cue (e.g. "my calendar")'
          className="w-full rounded-xl border-2 border-vast/15 bg-lumen px-3 py-2 font-body outline-none focus:border-vast"
        />
        <textarea
          value={expansion}
          onChange={(e) => setExpansion(e.target.value)}
          placeholder="Expanded text"
          rows={3}
          className="w-full rounded-xl border-2 border-vast/15 bg-lumen px-3 py-2 font-body outline-none focus:border-vast"
        />
        <button type="submit" className="btn-dark w-full !py-3">
          Save snippet
        </button>
      </form>
      <ul className="space-y-2">
        {snippets.map((snippet) => (
          <li
            key={snippet.id}
            className="rounded-xl border border-vast/10 px-3 py-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-body text-sm font-bold">“{snippet.cue}”</p>
                <p className="mt-1 font-body text-sm text-vast/70">
                  {snippet.expansion}
                </p>
                {snippet.shared && (
                  <p className="mt-1 font-body text-xs text-fathom">Shared snippet</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeSnippet(snippet.id)}
                className="font-body text-xs font-semibold text-vast/50 hover:text-pulse"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StylesPanel() {
  const { settings, setStyle } = useFlow();
  const styles: Array<{ id: WritingStyle; label: string; sample: string }> = [
    {
      id: "formal",
      label: "Formal",
      sample: "Hello, are you free for lunch tomorrow? Let’s do 12 if that works for you.",
    },
    {
      id: "casual",
      label: "Casual",
      sample: "Hey, are you free for lunch tomorrow? Let’s do 12 if that works for you.",
    },
    {
      id: "very-casual",
      label: "Very casual",
      sample: "hey are you free for lunch tomorrow? let’s do 12 if that works for you",
    },
  ];

  return (
    <div className="space-y-4">
      <p className="font-body text-sm text-vast/70">
        Let Flow shape your tone based on where you’re writing. With adapt-per-app
        on, switching Notion / Gmail / WhatsApp updates tone automatically.
      </p>
      {styles.map((style) => {
        const active = settings.style === style.id;
        return (
          <button
            key={style.id}
            type="button"
            onClick={() => setStyle(style.id)}
            className={`w-full rounded-2xl border-2 p-4 text-left transition ${
              active ? "border-vast bg-glow/40 shadow-pill" : "border-vast/15 hover:border-vast/40"
            }`}
          >
            <p className="font-body text-base font-bold">{style.label}</p>
            <p className="mt-2 font-body text-sm text-vast/70">{style.sample}</p>
          </button>
        );
      })}
    </div>
  );
}

function TeamPanel() {
  const {
    dictionary,
    snippets,
    addDictionaryEntry,
    addSnippet,
    wordCount,
  } = useFlow();
  const sharedDictionary = dictionary.filter((d) => d.shared);
  const sharedSnippets = snippets.filter((s) => s.shared);

  return (
    <div className="space-y-6">
      <p className="font-body text-sm text-vast/70">
        Shared voice tools keep teams aligned — dictionary, snippets, and usage.
      </p>

      <section className="rounded-2xl border-2 border-vast/10 p-4">
        <h3 className="font-body text-sm font-bold uppercase tracking-wide text-vast/50">
          Usage dashboard
        </h3>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-dawn/40 p-3">
            <p className="font-display text-3xl">{wordCount}</p>
            <p className="font-body text-xs text-vast/60">Total words</p>
          </div>
          <div className="rounded-xl bg-dawn/40 p-3">
            <p className="font-display text-3xl">4</p>
            <p className="font-body text-xs text-vast/60">Top apps</p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-body text-sm font-bold uppercase tracking-wide text-vast/50">
            Shared dictionary
          </h3>
          <button
            type="button"
            className="font-body text-xs font-semibold text-fathom"
            onClick={() => addDictionaryEntry("ACME", "Acme", true)}
          >
            + Add sample
          </button>
        </div>
        <ul className="space-y-2">
          {sharedDictionary.length === 0 && (
            <li className="font-body text-sm text-vast/50">No shared terms yet.</li>
          )}
          {sharedDictionary.map((entry) => (
            <li key={entry.id} className="rounded-xl bg-vast/5 px-3 py-2 font-body text-sm">
              {entry.word}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-body text-sm font-bold uppercase tracking-wide text-vast/50">
            Shared snippets
          </h3>
          <button
            type="button"
            className="font-body text-xs font-semibold text-fathom"
            onClick={() =>
              addSnippet(
                "team intro",
                "Hi team — quick update from today’s standup:",
                true,
              )
            }
          >
            + Add sample
          </button>
        </div>
        <ul className="space-y-2">
          {sharedSnippets.map((snippet) => (
            <li key={snippet.id} className="rounded-xl bg-vast/5 px-3 py-2 font-body text-sm">
              <span className="font-semibold">“{snippet.cue}”</span>
              <div className="text-vast/65">{snippet.expansion}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function SettingsPanel() {
  const { settings, updateSettings } = useFlow();

  const toggles: Array<{
    key: keyof typeof settings;
    label: string;
    description: string;
  }> = [
    {
      key: "removeFillers",
      label: "Remove fillers",
      description: "Strip um, uh, and similar pauses.",
    },
    {
      key: "backtrack",
      label: "Backtrack",
      description: "Understand mid-sentence corrections.",
    },
    {
      key: "numberedLists",
      label: "Numbered lists",
      description: "Format spoken numbered lists.",
    },
    {
      key: "autoPunctuation",
      label: "Auto punctuation",
      description: "Add punctuation from structure and pauses.",
    },
    {
      key: "syntaxAware",
      label: "Syntax awareness",
      description: "Recognize code-like terms and filenames.",
    },
    {
      key: "whisperMode",
      label: "Whisper mode",
      description: "Optimized for quiet shared spaces.",
    },
    {
      key: "autoLearnNames",
      label: "Spell names right",
      description: "Auto-learn uncommon name spellings from context.",
    },
    {
      key: "adaptStylePerApp",
      label: "Adapt tone per app",
      description: "Formal in Gmail/Docs, casual in WhatsApp, etc.",
    },
    {
      key: "privacyMode",
      label: "Privacy mode",
      description: "Keep dictation local in this browser clone.",
    },
  ];

  return (
    <div className="space-y-3">
      {toggles.map((toggle) => {
        const enabled = Boolean(settings[toggle.key]);
        return (
          <button
            key={toggle.key}
            type="button"
            onClick={() =>
              updateSettings({
                [toggle.key]: !enabled,
              } as Partial<typeof settings>)
            }
            className="flex w-full items-start justify-between gap-4 rounded-2xl border-2 border-vast/10 px-4 py-3 text-left hover:border-vast/30"
          >
            <div>
              <p className="font-body text-sm font-bold">{toggle.label}</p>
              <p className="mt-1 font-body text-xs text-vast/60">
                {toggle.description}
              </p>
            </div>
            <span
              className={`mt-0.5 inline-flex h-6 w-11 items-center rounded-full border-2 border-vast px-0.5 transition ${
                enabled ? "bg-fathom" : "bg-lumen-dark"
              }`}
            >
              <span
                className={`h-4 w-4 rounded-full bg-lumen transition ${
                  enabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
