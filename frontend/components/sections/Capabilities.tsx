'use client';

import Image from 'next/image';
import {
  Boxes,
  MessagesSquare,
  ImagePlus,
  SlidersHorizontal,
  ScanSearch,
  ListChecks,
  Check,
  Minus,
  X,
  Search,
  FolderArchive,
  Download,
  Layers,
  Split,
  FolderSync,
} from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { TiltCard } from '@/components/ui/TiltCard';
import { BoundingBoxes } from '@/components/ui/BoundingBox';
import { imageById, unsplash } from '@/lib/images';

function Thumb({
  id,
  className = '',
  sizes = '240px',
}: {
  id: string;
  className?: string;
  sizes?: string;
}) {
  const image = imageById(id);
  return (
    <div className={`relative overflow-hidden rounded-12 border border-white/70 bg-white shadow-soft ${className}`}>
      <Image src={unsplash(image.photo, 600)} alt={image.alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

export function Capabilities() {
  return (
    <section id="capabilities" className="section">
      <div className="container">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            title={
              <>
                Search precisely.
                <br />
                Organize automatically.
              </>
            }
            description="VisualFind provides two core capabilities: discover specific images using natural-language queries, and automatically cluster massive image collections into organized groups with ZIP export."
          />
          <Reveal delay={0.2} className="shrink-0">
            <div className="flex items-center gap-3 rounded-16 border border-line bg-white/60 p-4 backdrop-blur">
              <span className="grid h-10 w-10 place-items-center rounded-12 bg-banana text-ink">
                <Search size={17} />
              </span>
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                  Core capabilities
                </p>
                <p className="text-sm font-medium text-ink">Visual Search · Auto-Grouping · ZIP Export</p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:mt-14 md:grid-cols-6">
          {/* 1. Multi-object Visual Search */}
          <Reveal className="md:col-span-3" delay={0.05}>
            <TiltCard
              max={3}
              className="group h-full overflow-hidden rounded-16 border border-line bg-butter/70 p-6 md:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="grid h-10 w-10 place-items-center rounded-12 border border-ink/10 bg-white/70 text-ink">
                    <Boxes size={17} />
                  </span>
                  <h3 className="mt-4 font-display text-[20px] font-semibold normal-case tracking-[-0.01em] text-ink">
                    1. Multi-Object Visual Search
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-6 text-ink/60">
                    Ask for multiple objects in a single query. VisualFind evaluates each condition
                    independently to locate images containing all requested elements.
                  </p>
                </div>
              </div>

              <div className="relative mt-6 h-[170px] overflow-hidden rounded-12 border border-ink/10 bg-white/45">
                <div className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/60">
                  <Search size={11} />
                  laptop + phone + coffee
                </div>
                <div className="absolute left-5 top-14 w-[46%] rotate-[-3deg]">
                  <Thumb id="workspace" className="aspect-[4/3]" sizes="260px" />
                </div>
                <div className="absolute right-6 top-20 w-[38%] rotate-[4deg]">
                  <Thumb id="coffee" className="aspect-[4/3]" sizes="220px" />
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* 2. Natural-Language Search */}
          <Reveal className="md:col-span-3" delay={0.1}>
            <TiltCard
              max={3}
              className="group flex h-full flex-col overflow-hidden rounded-16 border border-line bg-lilac/35 p-6 md:p-7"
            >
              <span className="grid h-10 w-10 place-items-center rounded-12 border border-ink/10 bg-white/70 text-ink">
                <MessagesSquare size={17} />
              </span>
              <h3 className="mt-4 font-display text-[20px] font-semibold normal-case tracking-[-0.01em] text-ink">
                2. Natural-Language Image Search
              </h3>
              <p className="mt-2 text-[13.5px] leading-6 text-ink/60">
                Describe visual concepts the way you speak. Sentences are parsed into explicit
                objects, visual attributes and relationship conditions.
              </p>

              <div className="mt-auto pt-6">
                <div className="rounded-12 border border-ink/10 bg-white/75 p-3.5 shadow-soft">
                  <p className="text-[12px] leading-5 text-ink/70">
                    a person carrying a red backpack near a bicycle
                    <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-ink/60" />
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {['person', 'backpack', 'red', 'bicycle'].map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full bg-ink/[0.06] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink/55"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* 3. Attribute-Based Image Grouping (Major / Prominent) */}
          <Reveal className="md:col-span-4" delay={0.12}>
            <TiltCard
              max={2.5}
              className="group h-full overflow-hidden rounded-16 border border-ink/15 bg-white p-6 shadow-sm md:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="grid h-10 w-10 place-items-center rounded-12 bg-banana text-ink shadow-xs">
                      <FolderSync size={18} />
                    </span>
                    <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-forest">
                      New Capability
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-[21px] font-semibold text-ink">
                    3. Attribute-Based Image Grouping
                  </h3>
                  <p className="mt-2 max-w-lg text-[13.5px] leading-6 text-ink/65">
                    Automatically partition large, uncurated collections into distinct folders based on
                    detected objects and visual attributes (e.g. sports bats, balls, footwear or apparel).
                  </p>
                </div>
                <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/35 sm:block">
                  Major
                </span>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 rounded-12 border border-line bg-eggshell/60 p-3.5">
                <div className="rounded-10 border border-line bg-white p-2.5 shadow-xs">
                  <p className="font-mono text-[10px] font-bold uppercase text-ink/50">Group A</p>
                  <p className="text-[12.5px] font-bold text-ink">Bat Images</p>
                  <span className="mt-1 inline-block rounded-full bg-mint/80 px-2 py-0.5 text-[9px] font-bold text-forest">
                    126 images
                  </span>
                </div>
                <div className="rounded-10 border border-line bg-white p-2.5 shadow-xs">
                  <p className="font-mono text-[10px] font-bold uppercase text-ink/50">Group B</p>
                  <p className="text-[12.5px] font-bold text-ink">Ball Images</p>
                  <span className="mt-1 inline-block rounded-full bg-mint/80 px-2 py-0.5 text-[9px] font-bold text-forest">
                    218 images
                  </span>
                </div>
                <div className="rounded-10 border border-line bg-white p-2.5 shadow-xs">
                  <p className="font-mono text-[10px] font-bold uppercase text-ink/50">Group C</p>
                  <p className="text-[12.5px] font-bold text-ink">Bat + Ball</p>
                  <span className="mt-1 inline-block rounded-full bg-banana/80 px-2 py-0.5 text-[9px] font-bold text-ink">
                    74 images
                  </span>
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* 4. Overlapping and Exclusive Grouping */}
          <Reveal className="md:col-span-2" delay={0.14}>
            <TiltCard
              max={3}
              className="group flex h-full flex-col overflow-hidden rounded-16 border border-line bg-mint/35 p-6"
            >
              <span className="grid h-10 w-10 place-items-center rounded-12 border border-ink/10 bg-white/70 text-ink">
                <Split size={17} />
              </span>
              <h3 className="mt-4 font-display text-[18px] font-semibold text-ink">
                4. Overlapping & Exclusive Modes
              </h3>
              <p className="mt-2 text-[12.5px] leading-5 text-ink/60">
                Choose between overlapping groups where an image belongs to multiple matching buckets,
                or strict exclusive categories.
              </p>

              <div className="mt-auto space-y-2 pt-5">
                <div className="rounded-8 border border-line bg-white/80 p-2 text-[11px]">
                  <strong className="text-ink">Overlapping:</strong> shared multi-tag sets
                </div>
                <div className="rounded-8 border border-line bg-white/80 p-2 text-[11px]">
                  <strong className="text-ink">Exclusive:</strong> strict mutually-exclusive bins
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* 5. Reference-Image Search */}
          <Reveal className="md:col-span-2" delay={0.16}>
            <TiltCard
              max={3}
              className="group flex h-full flex-col overflow-hidden rounded-16 border border-line bg-sakura/30 p-6"
            >
              <span className="grid h-10 w-10 place-items-center rounded-12 border border-ink/10 bg-white/70 text-ink">
                <ImagePlus size={17} />
              </span>
              <h3 className="mt-4 font-display text-[18px] font-semibold text-ink">
                5. Reference-Image Search
              </h3>
              <p className="mt-2 text-[12.5px] leading-5 text-ink/60">
                Upload a reference image to retrieve visually similar items using planned multimodal embeddings.
              </p>

              <div className="mt-auto pt-4">
                <div className="relative aspect-[16/10] overflow-hidden rounded-10 border border-ink/10 bg-white">
                  <Image
                    src={unsplash(imageById('backpack').photo, 400)}
                    alt="Reference item"
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-ink/80 px-2 py-0.5 text-[8px] font-semibold uppercase text-ivory">
                    Reference
                  </span>
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* 6. AND / OR / NOT Conditions */}
          <Reveal className="md:col-span-2" delay={0.18}>
            <TiltCard
              max={3}
              className="group flex h-full flex-col rounded-16 border border-line bg-sky/30 p-6"
            >
              <span className="grid h-10 w-10 place-items-center rounded-12 border border-ink/10 bg-white/70 text-ink">
                <SlidersHorizontal size={17} />
              </span>
              <h3 className="mt-4 font-display text-[18px] font-semibold text-ink">
                6. AND / OR / NOT Conditions
              </h3>
              <p className="mt-2 text-[12.5px] leading-5 text-ink/60">
                Combine inclusion and exclusion rules to specify exactly what should or should not appear.
              </p>

              <div className="mt-auto pt-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-mint px-2 py-0.5 text-[9.5px] font-bold text-forest">
                    person
                  </span>
                  <span className="text-[9px] font-bold text-ink/40">AND</span>
                  <span className="rounded-full bg-mint px-2 py-0.5 text-[9.5px] font-bold text-forest">
                    backpack
                  </span>
                  <span className="text-[9px] font-bold text-ink/40">NOT</span>
                  <span className="rounded-full bg-watermelon/15 px-2 py-0.5 text-[9.5px] font-bold text-watermelon">
                    motorcycle
                  </span>
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* 7. Object Highlighting & Result Explanations */}
          <Reveal className="md:col-span-2" delay={0.2}>
            <TiltCard
              max={3}
              className="group flex h-full flex-col overflow-hidden rounded-16 border border-line bg-butter/60 p-6"
            >
              <span className="grid h-10 w-10 place-items-center rounded-12 border border-ink/10 bg-white/70 text-ink">
                <ScanSearch size={17} />
              </span>
              <h3 className="mt-4 font-display text-[18px] font-semibold text-ink">
                7. Highlighting & Explanations
              </h3>
              <p className="mt-2 text-[12.5px] leading-5 text-ink/60">
                Inspect every result with illustrative bounding boxes and plain-language match evidence.
              </p>

              <div className="mt-auto pt-4">
                <div className="relative aspect-[16/10] overflow-hidden rounded-10 border border-ink/10 bg-white">
                  <Image
                    src={unsplash(imageById('bicycle-street').photo, 400)}
                    alt="Highlight preview"
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                  <BoundingBoxes boxes={imageById('bicycle-street').objects} compact />
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* 8. ZIP Export of Organized Collections (Prominent Full Width) */}
          <Reveal className="md:col-span-6" delay={0.22}>
            <TiltCard
              max={2}
              className="overflow-hidden rounded-16 border border-line bg-white/80 p-6 shadow-sm md:p-8"
            >
              <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-center">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-10 w-10 place-items-center rounded-12 bg-banana text-ink shadow-xs">
                      <FolderArchive size={18} />
                    </span>
                    <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-forest">
                      Automated Export
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-[22px] font-semibold text-ink">
                    8. Automated ZIP Export of Organized Collections
                  </h3>
                  <p className="mt-2 max-w-lg text-[13.5px] leading-6 text-ink/65">
                    Every generated category or cluster can be packaged into an independent, ready-to-download
                    ZIP archive. Export multiple distinct collections with a single click.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] text-ink/60">
                    <span className="rounded-pill border border-line bg-eggshell px-3 py-1">
                      bat_images.zip
                    </span>
                    <span className="rounded-pill border border-line bg-eggshell px-3 py-1">
                      ball_images.zip
                    </span>
                    <span className="rounded-pill border border-line bg-eggshell px-3 py-1">
                      bat_and_ball.zip
                    </span>
                  </div>
                </div>

                <div className="rounded-14 border border-line bg-eggshell/70 p-4">
                  <div className="flex items-center justify-between border-b border-line pb-2.5">
                    <span className="font-mono text-[11px] font-bold text-ink">Proposed Package Structure</span>
                    <span className="text-[10px] text-forest font-semibold">ZIP Output</span>
                  </div>
                  <div className="mt-3 space-y-2 font-mono text-[11.5px] text-ink/75">
                    <div className="flex items-center justify-between rounded-8 bg-white p-2 border border-line/60">
                      <span>📦 bat_images.zip</span>
                      <span className="text-[10.5px] text-ink/45">126 files</span>
                    </div>
                    <div className="flex items-center justify-between rounded-8 bg-white p-2 border border-line/60">
                      <span>📦 ball_images.zip</span>
                      <span className="text-[10.5px] text-ink/45">218 files</span>
                    </div>
                    <div className="flex items-center justify-between rounded-8 bg-white p-2 border border-line/60">
                      <span>📦 bat_and_ball.zip</span>
                      <span className="text-[10.5px] text-ink/45">74 files</span>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
