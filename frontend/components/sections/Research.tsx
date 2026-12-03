'use client';

import Image from 'next/image';
import {
  Search,
  ScanSearch,
  Layers,
  Database,
  Crop,
  ListOrdered,
  Check,
  Minus,
  ArrowDown,
  ScanLine,
} from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { BoundingBoxes } from '@/components/ui/BoundingBox';
import { imageById, unsplash } from '@/lib/images';

const pipeline = [
  {
    icon: Search,
    title: 'Natural-language parsing',
    tech: 'Query parser',
    description: 'Queries are planned to be parsed into explicit objects, attributes and boolean conditions.',
  },
  {
    icon: ScanSearch,
    title: 'Object detection',
    tech: 'YOLO (Planned)',
    description: 'Object detection models are intended to locate objects in images and return their bounding boxes.',
  },
  {
    icon: Layers,
    title: 'Image-text embeddings',
    tech: 'CLIP / SigLIP (Planned)',
    description: 'Multimodal embeddings are intended to map images and text into a shared vector space for semantic retrieval.',
  },
  {
    icon: Database,
    title: 'Vector retrieval',
    tech: 'FAISS / Qdrant (Planned)',
    description: 'Candidate images are intended to be retrieved using visual similarity before further ranking.',
  },
  {
    icon: Crop,
    title: 'Image processing',
    tech: 'Image pipeline',
    description: 'Images are planned to be decoded, normalized and prepared for detection and embeddings.',
  },
  {
    icon: ListOrdered,
    title: 'Compositional ranking',
    tech: 'Condition scoring',
    description: 'Results are designed to be ordered by how completely they satisfy the full set of query conditions.',
  },
];

export function Research() {
  const result = imageById('team');

  return (
    <section
      id="research"
      className="grain relative overflow-hidden bg-ink py-20 text-ivory md:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines opacity-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(207,195,255,0.22),transparent_68%)] blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,247,133,0.16),transparent_68%)] blur-2xl"
      />

      <div className="container relative">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <SectionHeading
            dark
            title={
              <>
                How a visual query
                <br />
                becomes a result.
              </>
            }
            description="VisualFind is being designed around object detection, multimodal embeddings and vector retrieval. The proposed architecture describes a planned system where search results remain transparent and inspectable."
          />
          <Reveal delay={0.16}>
            <div className="rounded-16 border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory/40">
                A note on claims
              </p>
              <p className="mt-2 text-[12px] leading-5 text-ivory/55">
                No accuracy percentages, latency figures or benchmark results are published here.
                The architecture below describes the planned technical system, not an operational
                or benchmarked deployment.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Layered architecture illustration */}
        <Reveal delay={0.1} className="mt-12">
          <div className="relative">
            <div
              aria-hidden
              className="absolute inset-x-8 -bottom-3 top-3 rounded-24 border border-white/[0.06] bg-white/[0.02]"
            />
            <div
              aria-hidden
              className="absolute inset-x-4 -bottom-1.5 top-1.5 rounded-24 border border-white/[0.08] bg-white/[0.03]"
            />
            <div className="relative rounded-24 border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md md:p-6">
              <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
                {/* Query */}
                <div className="rounded-16 border border-white/10 bg-ink/60 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ivory/40">
                      Input · query
                    </p>
                    <span className="rounded-full bg-banana/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-banana">
                      Natural language
                    </span>
                  </div>
                  <p className="mt-3 text-[13px] leading-6 text-ivory/80">
                    “people working at a laptop, no phone”
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {[
                      { label: 'person', positive: true },
                      { label: 'laptop', positive: true },
                      { label: 'phone', positive: false },
                    ].map((condition) => (
                      <span
                        key={condition.label}
                        className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] ${
                          condition.positive
                            ? 'bg-mint/15 text-mint ring-1 ring-mint/20'
                            : 'bg-watermelon/15 text-watermelon ring-1 ring-watermelon/20'
                        }`}
                      >
                        {condition.positive ? '' : 'not '}
                        {condition.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-center py-1 lg:px-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-ivory/40">
                    <ArrowDown size={15} className="lg:-rotate-90" />
                  </span>
                </div>

                {/* Result */}
                <div className="rounded-16 border border-white/10 bg-ink/60 p-3">
                  <div className="flex items-center justify-between px-1 pb-2">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ivory/40">
                      Output · evidence
                    </p>
                    <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-mint">
                      <ScanLine size={10} />
                      2 of 2 matched
                    </span>
                  </div>
                  <div className="relative aspect-[16/9] overflow-hidden rounded-10">
                    <Image
                      src={unsplash(result.photo, 900)}
                      alt={result.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                    <BoundingBoxes boxes={result.objects} compact />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium capitalize text-ivory/60">
                      <Check size={10} className="text-mint" />
                      person
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium capitalize text-ivory/60">
                      <Check size={10} className="text-mint" />
                      laptop
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium capitalize text-ivory/35">
                      <Minus size={10} />
                      phone
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pipeline.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="group rounded-12 border border-white/[0.08] bg-white/[0.03] p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="grid h-7 w-7 place-items-center rounded-8 border border-white/10 bg-white/[0.05] text-ivory/60 transition-colors group-hover:text-banana">
                          <Icon size={13} />
                        </span>
                        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-ivory/25">
                          0{index + 1}
                        </span>
                      </div>
                      <p className="mt-2.5 text-[12px] font-medium text-ivory/85">{item.title}</p>
                      <p className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-banana/70">
                        {item.tech}
                      </p>
                      <p className="mt-1.5 text-[10.5px] leading-4 text-ivory/40">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.16} className="mt-8">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                title: 'Evidence over assertion',
                description: 'Boxes and condition reports are part of the result, not an afterthought.',
              },
              {
                title: 'Conditions stay visible',
                description: 'A query is always inspectable as a set of explicit constraints.',
              },
              {
                title: 'Honest scope',
                description: 'Image search is the first version. Video indexing is planned, not shipped.',
              },
            ].map((principle) => (
              <div
                key={principle.title}
                className="rounded-12 border border-white/[0.08] bg-white/[0.025] p-4"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ivory/70">
                  {principle.title}
                </p>
                <p className="mt-1.5 text-[11px] leading-5 text-ivory/40">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
