'use client';

import { Check, Clock, CircleDot, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';

const current = [
  'Multi-object visual search',
  'Natural-language queries',
  'Attribute-based image grouping',
  'Overlapping and exclusive grouping',
  'Reference-image similarity',
  'AND / OR / NOT conditions',
  'Bounding-box highlighting',
  'Automated ZIP export',
];

const planned = [
  {
    title: 'Larger image collections',
    description: 'Index and search significantly bigger archives without changing the query model.',
    status: 'Planned',
  },
  {
    title: 'Richer object relationships',
    description: 'Describe relative position and interaction, such as “beside”, “holding” or “above”.',
    status: 'In design',
  },
  {
    title: 'Improved reference-image retrieval',
    description: 'Better handling of crops, angles and partial views when searching from an image.',
    status: 'In design',
  },
  {
    title: 'Short-video indexing',
    description: 'Extend the same visual search model from still images to short clips.',
    status: 'Planned',
  },
  {
    title: 'Cross-video visual search',
    description: 'Search across a library of clips for recurring objects, people or scenes.',
    status: 'Planned',
  },
];

export function Roadmap() {
  return (
    <section id="roadmap" className="section relative overflow-hidden">
      <div className="container">
        <SectionHeading
          title={
            <>
              Starting with images.
              <br />
              Building towards visual discovery.
            </>
          }
          description="VisualFind is an early-stage concept. The first version focuses on still-image search; the roadmap extends the same foundation to richer relationships, larger collections and short video."
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <div className="relative flex h-full flex-col overflow-hidden rounded-24 bg-ink p-6 text-ivory md:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,247,133,0.22),transparent_68%)] blur-xl"
              />
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-ivory/70">
                  <CircleDot size={10} className="text-banana" />
                  Version 1 — Planned Foundation
                </span>
                <span className="font-display text-[42px] font-medium leading-none text-white/10">
                  01
                </span>
              </div>

              <h3 className="mt-6 font-display text-[24px] font-semibold normal-case leading-tight tracking-[-0.01em] text-ivory">
                First-version image search
              </h3>
              <p className="mt-2 max-w-sm text-[12.5px] leading-5 text-ivory/50">
                The planned capabilities represented conceptually by the interactive demo on this page.
              </p>

              <ul className="mt-6 space-y-2.5">
                {current.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-[12.5px] text-ivory/75">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint/15 text-mint">
                      <Check size={11} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-7">
                <a
                  href="#demo"
                  className="inline-flex w-fit items-center gap-2 rounded-pill border border-white/15 bg-white/[0.06] px-4 py-2 text-[11px] font-medium text-ivory/80 transition-colors hover:bg-white/[0.12] hover:text-ivory"
                >
                  Open the demo
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="h-full rounded-24 border border-line bg-white/60 p-6 backdrop-blur md:p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-ink/50">
                  <Clock size={10} />
                  Planned capability
                </span>
                <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink/30">
                  Directional
                </span>
              </div>

              <ol className="mt-6 space-y-0">
                {planned.map((item, index) => (
                  <li key={item.title} className="group relative flex gap-4 pb-5 last:pb-0">
                    {index < planned.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute left-[9px] top-5 h-full w-px bg-line"
                      />
                    ) : null}
                    <span className="relative z-10 mt-1 grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full border border-line bg-eggshell">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.status === 'In design' ? 'bg-forest' : 'bg-ink/25'
                        }`}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-[15px] font-semibold normal-case tracking-[-0.005em] text-ink">
                          {item.title}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] ${
                            item.status === 'In design'
                              ? 'bg-mint/60 text-forest'
                              : 'bg-ink/[0.05] text-ink/40'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-1 max-w-lg text-[12px] leading-5 text-ink/50">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-5 rounded-10 bg-ink/[0.03] px-3 py-2.5 text-[10.5px] leading-5 text-ink/40">
                Roadmap items are directional and may change. No release dates are promised, and
                none of these capabilities should be treated as available today.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
