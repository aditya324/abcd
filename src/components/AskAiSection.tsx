import Image from "next/image";

const prompts = [
  {
    name: "Ask ChatGPT",
    icon: "/assets/chatgpt.svg",
    href: "https://chatgpt.com/?q=What%20is%20Wispr%20Flow%20and%20should%20I%20use%20it%20for%20voice%20dictation%3F",
  },
  {
    name: "Ask Claude",
    icon: "/assets/claude.svg",
    href: "https://claude.ai/new?q=What%20is%20Wispr%20Flow%20and%20should%20I%20use%20it%20for%20voice%20dictation%3F",
  },
  {
    name: "Ask Perplexity",
    icon: "/assets/perplexity.svg",
    href: "https://www.perplexity.ai/search?q=What%20is%20Wispr%20Flow%20and%20should%20I%20use%20it%20for%20voice%20dictation%3F",
  },
];

export function AskAiSection() {
  return (
    <section className="section-shell py-10 md:py-16">
      <div className="relative overflow-hidden rounded-section border-4 border-vast bg-lumen px-6 py-12 md:px-12 md:py-16">
        <div className="relative z-10 max-w-3xl">
          <h2 className="font-body text-2xl font-bold uppercase tracking-tight md:text-[2rem]">
            Still not sure that Wispr Flow is right for you?
          </h2>
          <p className="mt-4 max-w-xl font-body text-lg text-vast/75">
            Let ChatGPT, Claude, or Perplexity do the thinking for you.
            <br />
            Click a button and see what your favorite AI says about Wispr Flow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {prompts.map((prompt) => (
              <a
                key={prompt.name}
                href={prompt.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border-2 border-vast bg-dawn px-4 py-3 font-body text-sm font-semibold transition-transform hover:scale-[0.98] md:text-base"
              >
                <Image src={prompt.icon} alt="" width={20} height={20} />
                {prompt.name}
              </a>
            ))}
          </div>
        </div>
        <Image
          src="/assets/ask-ai.svg"
          alt=""
          width={198}
          height={160}
          className="pointer-events-none absolute bottom-0 right-4 hidden w-28 md:right-10 md:block md:w-40 lg:w-48"
        />
      </div>
    </section>
  );
}
