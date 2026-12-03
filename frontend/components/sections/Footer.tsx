'use client';

import { ArrowUp } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

const groups = [
  {
    title: 'Product',
    links: [
      { label: 'Capabilities', href: '#capabilities' },
      { label: 'Image Grouping & ZIP', href: '#grouping' },
      { label: 'Visual Search Demo', href: '#demo' },
      { label: 'Dashboard prototype', href: '/dashboard' },
      { label: 'How it works', href: '#how-it-works' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'Developers', href: '#developers' },
      { label: 'Research', href: '#research' },
      { label: 'Roadmap', href: '#roadmap' },
      { label: 'Applications', href: '#use-cases' },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink text-ivory">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(207,195,255,0.14),transparent_68%)] blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid-lines opacity-40"
      />

      <div className="container relative pb-8 pt-16 md:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.5fr_0.75fr_0.75fr]">
          <div>
            <a href="#hero" className="inline-flex rounded-8 transition-opacity hover:opacity-80">
              <Logo dark />
            </a>
            <p className="mt-5 max-w-sm text-[13px] leading-6 text-ivory/55">
              An AI-powered visual search and image organization platform. Discover images with
              natural language, cluster collections by visual attributes, and export ready-to-use
              ZIP archives.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-ivory/55">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-mint" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
                </span>
                Concept · in development
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-ivory/40">
                Image search first
              </span>
            </div>
          </div>

          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory/35">
                {group.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-[13px] text-ivory/60 transition-colors hover:text-ivory"
                    >
                      {link.label}
                      <span className="h-px w-0 bg-banana transition-all duration-300 group-hover:w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-[11px] text-ivory/35">
            © {year} VisualFind. An early-stage concept — no production service or live AI backend is offered.
          </p>
          <div className="flex items-center gap-5">
            <p className="text-[10px] uppercase tracking-[0.12em] text-ivory/25">
              Built with Next.js
            </p>
            <a
              href="#hero"
              className="group inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory/40 transition-colors hover:text-ivory"
            >
              Back to top
              <ArrowUp
                size={12}
                className="transition-transform duration-300 group-hover:-translate-y-0.5"
              />
            </a>
          </div>
        </div>
      </div>

      <div aria-hidden className="relative select-none overflow-hidden px-4">
        <p
          className="display whitespace-nowrap text-center text-[clamp(3.6rem,14.5vw,12rem)] leading-[0.72] tracking-[-0.02em] text-white/[0.055]"
          style={{ transform: 'translateY(14%)' }}
        >
          VisualFind
        </p>
      </div>
    </footer>
  );
}
