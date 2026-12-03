'use client';

import Image from 'next/image';
import { ArrowUpRight, ScanSearch } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { TiltCard } from '@/components/ui/TiltCard';
import { BoundingBoxes } from '@/components/ui/BoundingBox';
import { Marquee } from '@/components/ui/Marquee';
import {
  marqueeRowOne,
  marqueeRowTwo,
  unsplash,
  useCaseImages,
  type VisualImage,
} from '@/lib/images';

type Application = {
  number: string;
  label: string;
  title: string;
  description: string;
  image: VisualImage;
  highlights: string[];
};

const applications: Application[] = [
  {
    number: '01',
    label: 'E-commerce',
    title: 'Product catalogs',
    description:
      'Potential application: search items by context and group products by category, color and visual attributes for catalog management.',
    image: useCaseImages.commerce,
    highlights: ['person', 'shopping', 'bags'],
  },
  {
    number: '02',
    label: 'Photography',
    title: 'Image archives',
    description:
      'Potential application: search archives and organize large photo collections automatically into curated, downloadable groups.',
    image: useCaseImages.photography,
    highlights: ['camera', 'instant', 'product'],
  },
  {
    number: '03',
    label: 'Operations',
    title: 'Warehouse & inventory',
    description:
      'Potential application: categorize inventory photographs based on detected objects and inspect packaging conditions.',
    image: useCaseImages.warehouse,
    highlights: ['shelves', 'boxes', 'aisle'],
  },
  {
    number: '04',
    label: 'Research',
    title: 'Laboratory collections',
    description:
      'Potential application: search experimental imagery and group specimen images based on relevant visual characteristics.',
    image: useCaseImages.research,
    highlights: ['pipette', 'plates', 'sample'],
  },
  {
    number: '05',
    label: 'Sports Media',
    title: 'Equipment & match sorting',
    description:
      'Potential application: separate images containing specific sports equipment (e.g. bats, balls, or kits) into isolated ZIP packages.',
    image: useCaseImages.commerce,
    highlights: ['sports', 'equipment', 'gear'],
  },
];

export function UseCases() {
  return (
    <section id="use-cases" className="section relative overflow-hidden">
      <div className="container">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            title={
              <>
                Where VisualFind
                <br />
                could be used.
              </>
            }
            description="Potential applications across image collections where questions are visual — what is in the image, what is beside it, or what is present. These illustrate future possibilities rather than active deployments."
          />
          <Reveal delay={0.18}>
            <div className="inline-flex items-center gap-2 rounded-pill border border-line bg-white/60 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45 backdrop-blur">
              <ScanSearch size={13} />
              Potential applications
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {applications.map((application, index) => (
            <Reveal key={application.number} delay={index * 0.06}>
              <TiltCard
                max={2.5}
                className="group relative overflow-hidden rounded-16 border border-line bg-white shadow-sm"
              >
                <div className="relative aspect-[16/11] overflow-hidden">
                  <Image
                    src={unsplash(application.image.photo, 1400)}
                    alt={application.image.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />

                  <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <BoundingBoxes boxes={application.image.objects} />
                  </div>

                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full bg-ivory/90 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ink backdrop-blur">
                      {application.label}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory/60">
                      {application.number}
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <h3 className="font-display text-[22px] font-semibold normal-case leading-tight tracking-[-0.01em] text-ivory md:text-[26px]">
                          {application.title}
                        </h3>
                        <p className="mt-2 max-w-md text-[12.5px] leading-5 text-ivory/70">
                          {application.description}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {application.highlights.map((highlight) => (
                            <span
                              key={highlight}
                              className="rounded-full border border-ivory/20 bg-ivory/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-ivory/70 backdrop-blur"
                            >
                              {highlight}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ivory/25 bg-ivory/10 text-ivory backdrop-blur transition-transform duration-300 group-hover:-translate-y-1 group-hover:bg-banana group-hover:text-ink">
                        <ArrowUpRight size={16} />
                      </span>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mt-14 md:mt-20">
        <div className="container mb-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
            Sample collections
          </p>
          <p className="text-[10px] font-medium text-ink/35">
            Illustrative images · hover to pause
          </p>
        </div>
        <div className="space-y-4">
          <Marquee items={marqueeRowOne} direction="left" speed={52} />
          <Marquee items={marqueeRowTwo} direction="right" speed={58} />
        </div>
      </div>
    </section>
  );
}
