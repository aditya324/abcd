const pills = [
  { id: "speak", label: "Speak" },
  { id: "refine", label: "Refine" },
  { id: "personalize", label: "Personalize" },
  { id: "collaborate", label: "Collaborate" },
  { id: "build", label: "Build" },
];

export function Hero() {
  return (
    <section className="section_ft-hero relative overflow-hidden pb-10 pt-32 md:pb-16 md:pt-40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(240,215,255,0.55),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(255,169,70,0.18),_transparent_45%)]" />
      <div className="section-shell relative">
        <div className="mx-auto flex w-full max-w-[50rem] flex-col items-center gap-6 text-center animate-fade-up">
          <h1 className="heading-display text-[clamp(3.5rem,12vw,7.5rem)] text-vast">
            Do more with
            <br />
            your voice
          </h1>
          <p className="max-w-xl font-body text-lg text-vast/80 md:text-xl">
            Voice-to-text that turns your thoughts into clear, polished text in any
            app or website.
          </p>

          <div className="ft-hero_pill-wrap mt-2 flex flex-wrap items-center justify-center gap-1">
            {pills.map((pill, index) => (
              <a
                key={pill.id}
                href={`#${pill.id}`}
                className="rounded-full border-2 border-vast bg-transparent px-4 py-2 font-body text-base font-bold leading-tight transition duration-300 hover:-rotate-[4deg] hover:bg-lumen-dark hover:shadow-pill"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {pill.label}
              </a>
            ))}
          </div>

          <a href="#download" className="btn-dark mt-4">
            Download Flow today
          </a>
        </div>
      </div>
    </section>
  );
}
