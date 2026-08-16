import Image from "next/image";

const items = [
  {
    title: "File tagging",
    body: "If you’re using Cursor or Windsurf, Flow recognizes filenames as you speak and automatically tags the right file in your workspace, bringing all its context into the conversation.",
  },
  {
    title: "Syntax awareness",
    body: "Dictation used to stumble on variables, so we fixed it. Flow parses your speech with full syntax awareness, ensuring code stays code. It interprets camelCase, snake_case, and nested paths correctly.",
  },
  {
    title: "Dev jargon",
    body: "Flow automatically recognizes developer-specific terminology like Supabase, Cloudflare, and Vercel, keeping your dictation accurate in technical contexts.",
  },
];

export function BuildSection() {
  return (
    <section id="build" className="section-shell py-10 md:py-16">
      <div className="relative overflow-hidden rounded-section">
        <Image
          src="/assets/build-bg.jpg"
          alt=""
          fill
          className="object-cover"
          priority={false}
        />
        <div className="absolute inset-0 bg-vast/75" />
        <div className="relative grid gap-10 px-6 py-16 text-lumen md:px-12 md:py-24 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:px-16">
          <div>
            <p className="eyebrow mb-4 text-lumen/60">Build</p>
            <h2 className="heading-display text-[clamp(2.5rem,6vw,4.6875rem)]">
              Built for developers, not just dictation.
            </h2>
            <p className="mt-6 max-w-xl font-body text-lg text-lumen/80">
              Flow understands syntax, file names, and code formatting so your voice
              fits seamlessly into your workflow.
            </p>
            <a href="#" className="btn-outline-light mt-8 inline-flex">
              Learn more
            </a>
          </div>

          <div className="grid gap-5">
            {items.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-lumen/20 bg-lumen/10 p-5 backdrop-blur-sm"
              >
                <h3 className="font-body text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 font-body text-sm leading-relaxed text-lumen/75">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
