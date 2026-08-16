"use client";

import { useEffect } from "react";
import { AssistantChat } from "./AssistantChat";
import { DictateScreen } from "./DictateScreen";
import { MemoryScreen } from "./MemoryScreen";
import { SidePanel, type PanelId } from "./SidePanel";
import { useNavigation, type AppTab } from "./NavigationProvider";
import { useState } from "react";

export function MobileShell() {
  const { tab, setTab, flash } = useNavigation();
  const [panel, setPanel] = useState<PanelId>(null);

  useEffect(() => {
    // Ensure the shell fills the viewport for nested scroll areas
    document.documentElement.style.height = "100%";
    document.body.style.height = "100%";
  }, []);

  return (
    <div className="relative mx-auto flex h-[100dvh] w-full max-w-lg flex-col overflow-hidden bg-lumen text-vast shadow-[0_0_80px_rgba(26,26,26,0.08)] md:my-4 md:h-[calc(100dvh-2rem)] md:rounded-[2rem] md:border-2 md:border-vast/10">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(240,215,255,0.5),_transparent_50%),radial-gradient(ellipse_at_bottom,_rgba(255,169,70,0.18),_transparent_45%)]" />

      <header className="flex shrink-0 items-center justify-between px-4 pb-1 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-2">
          <div className="rounded-2xl border-2 border-vast bg-dawn px-2.5 py-1.5">
            <span className="font-display text-xl leading-none">Flow</span>
          </div>
          <p className="font-body text-xs text-vast/55">Voice assistant</p>
        </div>
        <button
          type="button"
          onClick={() => setPanel("settings")}
          className="rounded-full border border-vast/15 px-3 py-1.5 font-body text-xs font-semibold"
        >
          Settings
        </button>
      </header>

      {flash && (
        <div className="mx-4 mb-2 shrink-0 rounded-2xl border-2 border-fathom bg-fathom/10 px-3 py-2 font-body text-xs font-semibold text-fathom">
          {flash} — you’re on the Dictate tab.
        </div>
      )}

      <main className="min-h-0 flex-1 overflow-hidden">
        {tab === "assistant" && <AssistantChat />}
        {tab === "dictate" && <DictateScreen onOpenPanel={setPanel} />}
        {tab === "memory" && <MemoryScreen onOpenPanel={setPanel} />}
      </main>

      <nav className="grid shrink-0 grid-cols-3 gap-1 border-t border-vast/10 bg-lumen/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
        {(
          [
            ["assistant", "Assistant"],
            ["dictate", "Dictate"],
            ["memory", "Memory"],
          ] as const
        ).map(([id, label]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as AppTab)}
              className={`rounded-2xl px-2 py-2.5 font-body text-xs font-bold transition ${
                active ? "bg-dawn text-vast" : "text-vast/50"
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      <SidePanel panel={panel} onClose={() => setPanel(null)} />
      {panel && (
        <button
          type="button"
          aria-label="Close panel"
          className="fixed inset-0 z-[55] bg-vast/25"
          onClick={() => setPanel(null)}
        />
      )}
    </div>
  );
}
