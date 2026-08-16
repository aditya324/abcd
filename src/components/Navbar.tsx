"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "#", label: "Dictation" },
  { href: "#", label: "Notetaker" },
  { href: "#", label: "Business" },
  { href: "#", label: "Pricing" },
  { href: "#", label: "Lab" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-[999]">
      <div className="mx-auto mt-4 w-full max-w-[57rem] px-5 md:px-0">
        <nav className="flex items-center justify-between gap-4 rounded-2xl border border-vast/10 bg-lumen/90 px-4 py-3 shadow-[0_8px_30px_rgba(26,26,26,0.06)] backdrop-blur-md md:px-5">
          <Link href="/features" className="flex shrink-0 items-center gap-2">
            <Image
              src="/assets/navbar_logo.svg"
              alt="Wispr Flow"
              width={120}
              height={28}
              priority
              className="h-7 w-auto"
            />
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="font-body text-[0.95rem] font-medium text-vast/80 transition-colors hover:text-vast"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <a href="#download" className="btn-primary !py-3 !px-4 text-sm">
              Download free
            </a>
          </div>

          <button
            type="button"
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-vast md:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <div className="flex flex-col gap-1.5">
              <span className={`h-0.5 w-5 bg-vast transition ${open ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`h-0.5 w-5 bg-vast transition ${open ? "opacity-0" : ""}`} />
              <span className={`h-0.5 w-5 bg-vast transition ${open ? "-translate-y-2 -rotate-45" : ""}`} />
            </div>
          </button>
        </nav>

        {open && (
          <div className="mt-2 rounded-2xl border border-vast/10 bg-lumen p-4 shadow-lg md:hidden">
            <div className="flex flex-col gap-3">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-body text-base font-medium"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <a href="#download" className="btn-primary mt-2 text-center" onClick={() => setOpen(false)}>
                Download free
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
