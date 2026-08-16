"use client";

import { useState } from "react";

const items = [
  {
    id: "backtrack",
    label: "Backtrack",
    title: "Change your mind mid-sentence",
    body: "Flow understands when you change your mind. Say “Let’s meet at 2… actually 3,” and Flow writes the corrected version instantly.",
    demo: {
      before: "Let’s meet at 2… actually 3pm tomorrow",
      after: "Let’s meet at 3pm tomorrow.",
      tags: ["Correction identified"],
    },
  },
  {
    id: "fillers",
    label: "Remove fillers",
    title: "Clean text, naturally",
    body: "Flow automatically removes “um,” “uh,” and other pauses so your text is clean and natural.",
    demo: {
      before: "Umm, hope your week has started well… I was talking to Cheyene earlier",
      after: "Hope your week has started well. I was talking to Cheyene earlier.",
      tags: ["Filler identified"],
    },
  },
  {
    id: "lists",
    label: "Numbered lists",
    title: "Speak structure into existence",
    body: "Just speak the numbers: “Going to the store for 1. Apples 2. Bananas 3. Oranges.” Flow turns it into a formatted list.",
    demo: {
      before: "Going to the store for 1. Apples 2. Bananas 3. Oranges",
      after: "Going to the store for:\n1. Apples\n2. Bananas\n3. Oranges",
      tags: ["List formatted"],
    },
  },
  {
    id: "punctuation",
    label: "Auto punctuation",
    title: "Punctuation from your pauses",
    body: "Flow detects punctuation naturally from your pauses and tone. You can also dictate marks like “comma” or “question mark” for precision.",
    demo: {
      before: "can you check if the notes were sent out or if they’re still waiting",
      after: "Can you check if the notes were sent out, or if they’re still waiting?",
      tags: ["Punctuation added"],
    },
  },
];

export function RefineSection() {
  const [active, setActive] = useState(items[0].id);
  const current = items.find((item) => item.id === active) ?? items[0];

  return (
    <section id="refine" className="section-shell py-16 md:py-24">
      <div className="mx-auto max-w-4xl text-center">
        <p className="eyebrow mb-4 text-vast/60">Refine</p>
        <h2 className="heading-display text-[clamp(2.75rem,7vw,4.6875rem)] text-vast">
          Flow <em className="italic">edits</em> while you speak.
        </h2>
        <p className="mx-auto mt-6 max-w-2xl font-body text-lg text-vast/75">
          Flow goes beyond basic dictation: cleaning up filler words, formatting
          lists, catching punctuation, and understanding corrections in real time.
        </p>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(item.id)}
              className={`rounded-full border-2 border-vast px-4 py-2 font-body text-lg font-bold transition duration-300 ${
                isActive
                  ? "-rotate-[4deg] bg-glow shadow-tab"
                  : "bg-lumen-dark hover:-rotate-[4deg] hover:bg-glow hover:shadow-tab"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="text-left">
          <h3 className="heading-display text-3xl md:text-4xl">{current.title}</h3>
          <p className="mt-4 font-body text-lg leading-relaxed text-vast/75">
            {current.body}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-section-sm border-2 border-vast bg-[linear-gradient(160deg,#ffffeb_0%,#f0d7ff_45%,#ffa946_100%)] p-6 shadow-[8px_8px_0_rgba(26,26,26,0.12)] md:p-8">
          <div className="mb-4 flex flex-wrap gap-2">
            {current.demo.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-vast/10 px-3 py-1 font-body text-xs font-semibold uppercase tracking-wide"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl bg-vast/5 p-4">
              <p className="mb-2 font-body text-xs font-semibold uppercase tracking-wide text-vast/50">
                You said
              </p>
              <p className="font-body text-base leading-relaxed text-vast/70 line-through decoration-pulse/40">
                {current.demo.before}
              </p>
            </div>
            <div className="rounded-2xl bg-lumen p-4 shadow-sm">
              <p className="mb-2 font-body text-xs font-semibold uppercase tracking-wide text-fathom">
                Flow wrote
              </p>
              <p className="whitespace-pre-line font-body text-base leading-relaxed text-vast">
                {current.demo.after}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
