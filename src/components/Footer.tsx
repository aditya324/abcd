import Image from "next/image";
import Link from "next/link";

const columns = [
  {
    title: "Get started",
    links: [
      "Pricing",
      "Privacy & Security",
      "Web demo",
      "Why Flow over built-in voice-to-text",
      "Microphone guide",
    ],
  },
  {
    title: "Professionals",
    links: [
      "Leaders",
      "Developers",
      "Creators",
      "Customer Support",
      "Students",
      "Lawyers",
      "Accessibility",
      "Sales",
    ],
  },
  {
    title: "Resources",
    links: [
      "Case studies",
      "Blog",
      "Use cases",
      "Web demo",
      "AI prompting guide",
      "Workflows",
      "Vibe coding",
      "Talk to support",
      "Talk to sales",
      "Help center",
    ],
  },
  {
    title: "Company",
    links: ["About", "Careers", "Trust center", "Become an affiliate", "Media kit", "What's new"],
  },
];

export function Footer() {
  return (
    <footer className="mt-10 border-t border-vast/10 bg-lumen">
      <div className="section-shell py-16 md:py-20">
        <div className="mb-14 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-section-sm border-2 border-vast bg-dawn/40 p-6 md:p-8">
            <p className="eyebrow text-vast/60">Products</p>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="font-body text-lg font-semibold">Wispr Flow Dictation</h3>
                <p className="mt-2 font-body text-sm text-vast/70">
                  The voice-to-text AI that turns speech into clear, polished writing
                  in every app.
                </p>
                <a href="#download" className="mt-4 inline-block font-body text-sm font-semibold underline underline-offset-4">
                  Download free
                </a>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-body text-lg font-semibold">Wispr Flow Notetaker</h3>
                  <span className="rounded-full bg-glow px-2 py-0.5 font-body text-[0.65rem] font-bold uppercase">
                    New
                  </span>
                </div>
                <p className="mt-2 font-body text-sm text-vast/70">
                  Meeting notes that are accurate enough to action on. Works in all
                  meetings.
                </p>
                <a href="#" className="mt-4 inline-block font-body text-sm font-semibold underline underline-offset-4">
                  Download free
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-start lg:justify-end">
            <Image
              src="/assets/flow-logo.svg"
              alt="Wispr Flow"
              width={180}
              height={48}
              className="h-12 w-auto opacity-90"
            />
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title}>
              <h4 className="font-body text-sm font-bold uppercase tracking-wide text-vast/50">
                {column.title}
              </h4>
              <ul className="mt-4 space-y-2">
                {column.links.map((link) => (
                  <li key={link}>
                    <Link
                      href="#"
                      className="font-body text-sm text-vast/80 transition-colors hover:text-vast"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-vast/10 pt-8 md:flex-row md:items-center md:justify-between">
          <p className="font-body text-sm text-vast/60">© Wispr Flow {new Date().getFullYear()}</p>
          <div className="flex flex-wrap gap-4">
            {["Terms", "Privacy", "Data Controls"].map((item) => (
              <Link
                key={item}
                href="#"
                className="font-body text-sm text-vast/60 hover:text-vast"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
