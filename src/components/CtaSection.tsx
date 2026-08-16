import Image from "next/image";

export function CtaSection() {
  return (
    <section id="download" className="section-shell py-6 md:py-10">
      <div className="relative min-h-[28rem] overflow-hidden rounded-section md:min-h-[36rem]">
        <Image
          src="/assets/cta-bg.webp"
          alt=""
          fill
          className="object-cover"
          priority={false}
        />
        <div className="absolute inset-0 bg-vast/45" />
        <div className="relative flex h-full min-h-[28rem] flex-col items-center justify-center px-6 py-20 text-center text-lumen md:min-h-[36rem]">
          <div className="mx-auto max-w-3xl animate-fade-up">
            <h2 className="heading-display text-[clamp(3rem,8vw,5rem)]">
              Ready to Flow
            </h2>
            <p className="mx-auto mt-5 max-w-xl font-body text-lg text-lumen/85 md:text-xl">
              Effortless voice dictation on desktop and mobile. 4× faster than
              typing, with AI edits built in.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href="#" className="btn-primary">
                Download for free
              </a>
              <a href="#" className="btn-outline-light">
                Try Flow
              </a>
            </div>
            <p className="mt-6 font-body text-sm text-lumen/70">
              Available on Mac, Windows, iPhone, and Android.
              <br />
              Free for 14 days.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
