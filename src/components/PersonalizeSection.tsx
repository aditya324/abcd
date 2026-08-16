"use client";

import Image from "next/image";
import { useState } from "react";

const tabs = [
  {
    id: "dictionary",
    label: "Dictionary",
    body: "Flow learns your words as you go. When you correct a spelling, Flow adds it automatically to your personal dictionary. You can also add industry terms or unique spellings manually.",
  },
  {
    id: "snippets",
    label: "Snippets",
    body: "Create voice shortcuts for things you say often, like scheduling links, intros, or FAQs. Just speak the cue, and Flow pastes the full, formatted text exactly where you need it.",
  },
  {
    id: "styles",
    label: "Styles",
    body: "Let Flow shape your tone based on where you’re writing, so you always sound like you. Go from formal in docs, to casual in messages, to enthusiastic in emails. (Only available in English and on desktop.)",
  },
];

export function PersonalizeSection() {
  const [active, setActive] = useState(tabs[0].id);
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  return (
    <section id="personalize" className="section-shell py-10 md:py-16">
      <div className="overflow-hidden rounded-section bg-[linear-gradient(180deg,#ffffeb_0%,#f0d7ff_100%)]">
        <div className="px-6 py-16 md:px-12 md:py-24">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
            <p className="eyebrow text-vast/60">Personalize</p>
            <h2 className="heading-display text-[clamp(2.75rem,7vw,4.6875rem)]">
              Flow <em className="italic">adapts</em> to you.
            </h2>
            <p className="max-w-xl font-body text-lg text-vast/75">
              Flow learns your words, phrases, and tone, and keeps them consistent
              across every app and device.
            </p>
            <a href="#download" className="btn-primary">
              Download
            </a>
          </div>

          <div className="mx-auto mt-14 max-w-5xl">
            <div className="mb-10 flex border-b-2 border-lumen-dark">
              {tabs.map((tab, index) => {
                const isActive = tab.id === active;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActive(tab.id)}
                    className={`flex-1 border-b-2 pb-4 pt-2 text-left font-display text-2xl leading-none tracking-tight transition md:text-[2rem] ${
                      index === 0 ? "pl-0" : "pl-2 md:pl-4"
                    } ${
                      isActive
                        ? "border-vast text-vast"
                        : "border-transparent text-vast/45 hover:text-vast/70"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="grid items-center gap-10 lg:grid-cols-[1fr_2fr]">
              <p className="font-body text-lg leading-relaxed text-vast/80 md:text-xl">
                {current.body}
              </p>
              <div className="relative aspect-[3/2] overflow-hidden rounded-section-sm">
                <Image
                  src="/assets/personalize-bg.webp"
                  alt="Personalize Flow"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-vast/20 via-transparent to-glow/20" />
                <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-vast/10 bg-lumen/95 p-4 shadow-lg backdrop-blur md:bottom-6 md:left-6 md:right-auto md:max-w-xs">
                  <p className="font-body text-xs font-semibold uppercase tracking-wide text-vast/50">
                    {current.label}
                  </p>
                  <p className="mt-2 font-display text-2xl leading-tight">
                    {current.id === "dictionary" && "Add a new word"}
                    {current.id === "snippets" && "my LinkedIn"}
                    {current.id === "styles" && "Formal → Casual"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
