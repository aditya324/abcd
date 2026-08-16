import Image from "next/image";

const features = [
  {
    icon: "/assets/grid-3x.svg",
    title: "Speak into any app",
    body: "Flow works everywhere: Notion, Gmail, Google Docs, WhatsApp, Cursor, anything with a text field.",
  },
  {
    icon: "/assets/user-check.svg",
    title: "Spells names right",
    body: "Flow uses surrounding context to spell uncommon names right, so you don’t have to fix it later.",
  },
  {
    icon: "/assets/world-map.svg",
    title: "100+ languages",
    body: "Flow works in 100+ languages, so you can dictate in Español, हिन्दी, 中文, 한국어, العربية, and more.",
  },
  {
    icon: "/assets/volume-low.svg",
    title: "Whisper",
    body: "Flow even works when you’re whispering, so you can keep dictating in shared, quiet spaces.",
  },
];

const platforms = [
  { name: "Mac", icon: "/assets/apple.svg" },
  { name: "Windows", icon: "/assets/windows.svg" },
  { name: "iPhone", icon: "/assets/apple.svg" },
  { name: "Android", icon: "/assets/android.svg" },
];

export function SpeakSection() {
  return (
    <div id="speak" className="section-shell pb-6 md:pb-10">
      <div className="overflow-hidden rounded-section bg-dawn">
        <div className="relative min-h-[22rem] md:min-h-[28rem]">
          <Image
            src="/assets/speak-graphic.svg"
            alt="Flow speak graphic"
            fill
            className="object-cover object-center opacity-90"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dawn via-transparent to-transparent" />
        </div>

        <section className="rounded-section bg-vast text-lumen">
          <div className="px-6 py-16 md:px-12 md:py-24 lg:px-16">
            <div className="speak-content_top mb-16 flex flex-col justify-between gap-8 md:mb-24 md:flex-row md:items-start">
              <div className="max-w-2xl">
                <p className="eyebrow mb-4 text-lumen/70">Speak</p>
                <h2 className="heading-display text-[clamp(2.5rem,6vw,4.6875rem)]">
                  Speak naturally. Flow writes it{" "}
                  <em className="italic">perfectly</em>.
                </h2>
              </div>
              <p className="max-w-sm font-body text-lg text-lumen/80 md:pt-10">
                Flow works wherever you work. Any app, device, or language.
              </p>
            </div>

            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {features.map((feature) => (
                <article key={feature.title} className="flex flex-col gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lumen/10">
                    <Image
                      src={feature.icon}
                      alt=""
                      width={28}
                      height={28}
                      className="brightness-0 invert opacity-90"
                    />
                  </div>
                  <h3 className="font-body text-xl font-semibold">{feature.title}</h3>
                  <p className="font-body text-base leading-relaxed text-lumen/75">
                    {feature.body}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-20 border-t border-lumen/15 pt-16 md:mt-28">
              <div className="mx-auto flex max-w-[60rem] flex-col items-center gap-8 text-center md:flex-row md:items-start md:justify-between md:text-left">
                <div className="max-w-md">
                  <h3 className="heading-display text-4xl md:text-5xl">
                    Works wherever you work
                  </h3>
                  <p className="mt-4 font-body text-base text-lumen/75 md:text-lg">
                    Flow runs seamlessly on desktop and mobile, keeping your voice
                    in sync across every device.
                  </p>
                </div>
                <div className="flex flex-col items-center gap-5 md:items-end">
                  <div className="flex flex-wrap justify-center gap-3 md:justify-end">
                    {platforms.map((p) => (
                      <div
                        key={p.name}
                        className="flex items-center gap-2 rounded-full border border-lumen/25 bg-lumen/5 px-4 py-2"
                      >
                        <Image
                          src={p.icon}
                          alt=""
                          width={16}
                          height={16}
                          className="brightness-0 invert"
                        />
                        <span className="font-body text-sm font-medium">{p.name}</span>
                      </div>
                    ))}
                  </div>
                  <a href="#download" className="btn-outline-light">
                    Download
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
