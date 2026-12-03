'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Search,
  GitCompare,
  ScanSearch,
  ArrowRight,
  FolderArchive,
  FolderSync,
  SlidersHorizontal,
  Layers,
  Sparkles,
  Download,
  UploadCloud,
} from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { TiltCard } from '@/components/ui/TiltCard';
import { BoundingBoxes } from '@/components/ui/BoundingBox';
import { imageById, unsplash } from '@/lib/images';

const findSteps = [
  {
    number: '01',
    icon: Search,
    title: 'Describe what you need',
    description:
      'Write a natural-language query, attach a reference image, or combine objects and conditions into explicit search rules.',
    tint: 'bg-butter/70',
  },
  {
    number: '02',
    icon: GitCompare,
    title: 'Analyse visual content',
    description:
      'The planned search engine will evaluate query conditions against indexed visual information and rank candidate images according to how well they match.',
    tint: 'bg-lilac/30',
  },
  {
    number: '03',
    icon: ScanSearch,
    title: 'Retrieve & inspect results',
    description:
      'Results are designed to show highlighted objects and explain which search conditions were satisfied.',
    tint: 'bg-mint/35',
  },
];

const organizeSteps = [
  {
    number: '01',
    icon: SlidersHorizontal,
    title: 'Define grouping criteria',
    description:
      'Set target visual categories — such as specific equipment, colors, or co-occurrences — and select Overlapping or Exclusive mode.',
    tint: 'bg-butter/70',
  },
  {
    number: '02',
    icon: FolderSync,
    title: 'Create separate groups',
    description:
      'The planned grouping engine processes the collection, clusters matching visual items, and isolates images into separate collections.',
    tint: 'bg-mint/35',
  },
  {
    number: '03',
    icon: FolderArchive,
    title: 'Export individual ZIPs',
    description:
      'Download each organized image collection as an independent, ready-to-use ZIP file with automated file naming.',
    tint: 'bg-lilac/30',
  },
];

export function HowItWorks() {
  const [journey, setJourney] = useState<'find' | 'organize'>('find');
  const currentSteps = journey === 'find' ? findSteps : organizeSteps;

  return (
    <section
      id="how-it-works"
      className="section relative overflow-hidden border-y border-line bg-ivory/70"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,247,133,0.45),transparent_68%)] blur-2xl"
      />
      <div className="container relative">
        <SectionHeading
          align="center"
          title={
            <>
              Two workflows.
              <br />
              One intelligent platform.
            </>
          }
          description="VisualFind supports two essential journeys: find individual images with precision evidence, or organize entire image libraries into downloadable ZIP categories."
        />

        {/* Journey Switcher */}
        <Reveal delay={0.12} className="mt-8 flex justify-center">
          <div className="inline-flex rounded-pill border border-line bg-white/80 p-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => setJourney('find')}
              className={`flex items-center gap-2 rounded-pill px-5 py-2 text-[12.5px] font-semibold transition-all duration-200 ${
                journey === 'find'
                  ? 'bg-ink text-ivory shadow-xs'
                  : 'text-ink/60 hover:text-ink'
              }`}
            >
              <Search size={14} />
              Journey A — Find Images
            </button>
            <button
              type="button"
              onClick={() => setJourney('organize')}
              className={`flex items-center gap-2 rounded-pill px-5 py-2 text-[12.5px] font-semibold transition-all duration-200 ${
                journey === 'organize'
                  ? 'bg-ink text-ivory shadow-xs'
                  : 'text-ink/60 hover:text-ink'
              }`}
            >
              <FolderArchive size={14} />
              Journey B — Organize & ZIP
            </button>
          </div>
        </Reveal>

        {/* Journey Flow Ribbon */}
        <div className="mt-5 text-center">
          <span className="inline-block rounded-full bg-ink/[0.04] px-4 py-1 font-mono text-[11px] text-ink/55 border border-line/60">
            {journey === 'find'
              ? 'Upload images → Describe what you need → Analyse visual content → Retrieve matching images → Inspect results'
              : 'Upload images → Define grouping criteria → Analyse visual content → Create separate groups → Export ZIP files'}
          </span>
        </div>

        <div className="relative mt-10">
          <div
            aria-hidden
            className="pointer-events-none absolute left-[12%] right-[12%] top-[64px] hidden border-t border-dashed border-ink/15 md:block"
          />
          <div className="grid gap-4 md:grid-cols-3">
            {currentSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} delay={index * 0.08}>
                  <TiltCard
                    max={4}
                    className={`group relative flex h-full flex-col overflow-hidden rounded-16 border border-line ${step.tint} p-6`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full border border-ink/10 bg-white/80 text-ink shadow-sm">
                        <Icon size={18} />
                      </span>
                      <span className="font-display text-[34px] font-medium leading-none text-ink/15">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-[19px] font-semibold normal-case tracking-[-0.01em] text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-6 text-ink/60">{step.description}</p>

                    <div className="flex flex-1 flex-col justify-center pt-6">
                      {journey === 'find' && index === 0 ? (
                        <div className="rounded-10 border border-ink/10 bg-white/75 p-3">
                          <p className="text-[11.5px] leading-5 text-ink/65">
                            a red backpack next to a bicycle
                            <span className="ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 animate-pulse bg-ink/50" />
                          </p>
                          <div className="mt-2 flex gap-1.5">
                            {['red', 'backpack', 'bicycle'].map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-ink/50"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {journey === 'find' && index === 1 ? (
                        <div className="space-y-1.5">
                          {[
                            { label: 'red backpack', value: '4 images', width: 'w-[92%]' },
                            { label: 'bicycle', value: '2 images', width: 'w-[62%]' },
                            { label: 'red backpack + bicycle', value: '1 image', width: 'w-[38%]' },
                          ].map((row) => (
                            <div
                              key={row.label}
                              className="rounded-8 border border-ink/10 bg-white/70 px-2.5 py-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-[10.5px] font-medium text-ink/65">
                                  {row.label}
                                </span>
                                <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.06em] text-ink/40">
                                  {row.value}
                                </span>
                              </div>
                              <div className="mt-1 h-1 w-full rounded-full bg-ink/10">
                                <div className={`h-full rounded-full bg-forest/60 ${row.width}`} />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {journey === 'find' && index === 2 ? (
                        <div className="relative aspect-[16/10] overflow-hidden rounded-10 border border-ink/10">
                          <Image
                            src={unsplash(imageById('backpack').photo, 600)}
                            alt={imageById('backpack').alt}
                            fill
                            sizes="320px"
                            className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
                          />
                          <BoundingBoxes boxes={imageById('backpack').objects} compact />
                          <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-ink/60">
                            1 of 1 matched
                          </span>
                        </div>
                      ) : null}

                      {journey === 'organize' && index === 0 ? (
                        <div className="rounded-10 border border-ink/10 bg-white/75 p-3 space-y-2">
                          <p className="text-[11px] font-semibold text-ink">Target Groups:</p>
                          <div className="flex flex-wrap gap-1">
                            <span className="rounded-full bg-mint/70 px-2 py-0.5 text-[9px] font-semibold text-forest">
                              + Cricket Bat
                            </span>
                            <span className="rounded-full bg-mint/70 px-2 py-0.5 text-[9px] font-semibold text-forest">
                              + Cricket Ball
                            </span>
                            <span className="rounded-full bg-watermelon/15 px-2 py-0.5 text-[9px] font-semibold text-watermelon">
                              − Footballs
                            </span>
                          </div>
                        </div>
                      ) : null}

                      {journey === 'organize' && index === 1 ? (
                        <div className="rounded-10 border border-ink/10 bg-white/75 p-3 space-y-1.5 font-mono text-[10.5px]">
                          <div className="flex justify-between">
                            <span className="text-ink/60">Bat Cluster:</span>
                            <span className="font-bold text-forest">126 items</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-ink/60">Ball Cluster:</span>
                            <span className="font-bold text-forest">218 items</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-ink/60">Co-occurrence:</span>
                            <span className="font-bold text-banana/90">74 items</span>
                          </div>
                        </div>
                      ) : null}

                      {journey === 'organize' && index === 2 ? (
                        <div className="rounded-10 border border-ink/10 bg-white/75 p-3 space-y-1.5 font-mono text-[10px]">
                          <div className="flex items-center gap-1.5 text-ink/75">
                            <Download size={11} className="text-forest" />
                            <span>bat_images.zip (126)</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-ink/75">
                            <Download size={11} className="text-forest" />
                            <span>ball_images.zip (218)</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-ink/75">
                            <Download size={11} className="text-forest" />
                            <span>bat_and_ball.zip (74)</span>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    {index < currentSteps.length - 1 ? (
                      <ArrowRight
                        aria-hidden
                        size={16}
                        className="absolute -right-2 top-[58px] z-20 hidden -translate-y-1/2 rounded-full bg-ivory p-1 text-ink/30 md:block"
                      />
                    ) : null}
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        </div>

        <Reveal delay={0.2} className="mt-8 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink/35">
            Visual Search & Automated Grouping are planned capabilities · Frontend demonstration uses sample data
          </p>
        </Reveal>
      </div>
    </section>
  );
}

