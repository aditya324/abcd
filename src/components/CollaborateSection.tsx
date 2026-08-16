import Image from "next/image";

const cards = [
  {
    icon: "/assets/diagram.svg",
    title: "Shared dictionary",
    body: "Add your team’s names, jargon, product terms, and acronyms to a shared dictionary so communication stays consistent for everyone.",
  },
  {
    icon: "/assets/diagram-nested.svg",
    title: "Shared snippets",
    body: "Create shortcuts for the things your team types often, like calendar links, support replies, or FAQs. Say a cue, and Flow inserts the full text instantly.",
  },
  {
    icon: "/assets/chart-bar.svg",
    title: "Usage dashboards",
    body: "Track adoption and impact with metrics like total words, top apps, and usage trends. Enterprise teams get even deeper insights.",
  },
];

export function CollaborateSection() {
  return (
    <div id="collaborate" className="section-shell py-6 md:py-10">
      <section className="overflow-hidden rounded-section bg-vast text-lumen">
        <div className="grid items-center gap-10 px-6 py-16 md:px-12 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-16">
          <div>
            <p className="eyebrow mb-4 text-lumen/60">Collaborate</p>
            <h2 className="heading-display text-[clamp(2.5rem,6vw,4.6875rem)]">
              Work better <em className="italic">together</em> with shared voice
              tools.
            </h2>
            <p className="mt-6 max-w-xl font-body text-lg text-lumen/75">
              Flow helps teams move faster with shared context, consistent language,
              and tools that keep everyone aligned.
            </p>
            <a href="#" className="btn-outline-light mt-8 inline-flex">
              Learn more
            </a>

            <div className="mt-14 grid gap-8 sm:grid-cols-3">
              {cards.map((card) => (
                <article key={card.title} className="flex flex-col gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lumen/10">
                    <Image
                      src={card.icon}
                      alt=""
                      width={24}
                      height={24}
                      className="brightness-0 invert opacity-90"
                    />
                  </div>
                  <h3 className="font-body text-lg font-semibold">{card.title}</h3>
                  <p className="font-body text-sm leading-relaxed text-lumen/70">
                    {card.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="animate-float overflow-hidden rounded-section-sm bg-dawn/20 p-4">
              <Image
                src="/assets/collab-img.svg"
                alt="Collaboration tools"
                width={560}
                height={560}
                className="h-auto w-full"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
