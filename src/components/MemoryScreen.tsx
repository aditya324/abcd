"use client";

import { useMemo } from "react";
import { useAssistant } from "./AssistantProvider";
import { useFlow } from "./FlowProvider";
import type { PanelId } from "./SidePanel";

type MemoryScreenProps = {
  onOpenPanel: (panel: NonNullable<PanelId>) => void;
};

export function MemoryScreen({ onOpenPanel }: MemoryScreenProps) {
  const { dictionary, snippets, wordCount, documents } = useFlow();
  const { messages } = useAssistant();

  const reminders = useMemo(
    () =>
      messages.filter(
        (m) =>
          m.role === "assistant" &&
          /reminder/i.test(m.content) &&
          m.id !== "welcome",
      ),
    [messages],
  );

  const filledApps = Object.entries(documents).filter(
    ([, doc]) => doc.text.trim().length > 0,
  );

  return (
    <div className="h-full overflow-y-auto px-4 pb-8 pt-2">
      <p className="font-body text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-vast/45">
        On-device memory
      </p>
      <h2 className="heading-display text-[2rem] leading-none">Your Flow</h2>
      <p className="mt-2 font-body text-sm text-vast/65">
        Names, snippets, and notes stay on this device — ready to sync when we
        ship the mobile app.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-3xl border border-vast/10 bg-dawn/40 p-4">
          <p className="font-display text-3xl">{wordCount}</p>
          <p className="font-body text-xs text-vast/60">Words flowed</p>
        </div>
        <div className="rounded-3xl border border-vast/10 bg-dawn/40 p-4">
          <p className="font-display text-3xl">{dictionary.length}</p>
          <p className="font-body text-xs text-vast/60">Known names</p>
        </div>
      </div>

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-body text-sm font-bold">Dictionary</h3>
          <button
            type="button"
            onClick={() => onOpenPanel("dictionary")}
            className="font-body text-xs font-semibold text-fathom"
          >
            Manage
          </button>
        </div>
        <ul className="space-y-2">
          {dictionary.slice(0, 6).map((entry) => (
            <li
              key={entry.id}
              className="rounded-2xl border border-vast/10 px-3 py-2 font-body text-sm"
            >
              {entry.word}
              {entry.replacement ? ` → ${entry.replacement}` : ""}
              {entry.learned ? " · learned" : ""}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-body text-sm font-bold">Snippets</h3>
          <button
            type="button"
            onClick={() => onOpenPanel("snippets")}
            className="font-body text-xs font-semibold text-fathom"
          >
            Manage
          </button>
        </div>
        <ul className="space-y-2">
          {snippets.slice(0, 4).map((snippet) => (
            <li
              key={snippet.id}
              className="rounded-2xl border border-vast/10 px-3 py-2 font-body text-sm"
            >
              <span className="font-semibold">“{snippet.cue}”</span>
              <div className="text-vast/60">{snippet.expansion}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h3 className="mb-2 font-body text-sm font-bold">Reminders</h3>
        {reminders.length === 0 ? (
          <p className="font-body text-sm text-vast/55">
            Say “remind me…” in Assistant to save one here.
          </p>
        ) : (
          <ul className="space-y-2">
            {reminders.slice(-5).map((item) => (
              <li
                key={item.id}
                className="rounded-2xl border border-vast/10 bg-lumen px-3 py-2 font-body text-sm whitespace-pre-wrap"
              >
                {item.content}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h3 className="mb-2 font-body text-sm font-bold">Dictated into apps</h3>
        {filledApps.length === 0 ? (
          <p className="font-body text-sm text-vast/55">
            Nothing yet — use the Dictate tab.
          </p>
        ) : (
          <ul className="space-y-2">
            {filledApps.map(([app, doc]) => (
              <li
                key={app}
                className="rounded-2xl border border-vast/10 px-3 py-2 font-body text-sm"
              >
                <p className="font-semibold capitalize">{app}</p>
                <p className="line-clamp-2 text-vast/65">{doc.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
