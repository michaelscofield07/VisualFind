'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, FolderArchive, PlayCircle } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { TiltCard } from '@/components/ui/TiltCard';
import { BoundingBoxes } from '@/components/ui/BoundingBox';
import { imageById, unsplash } from '@/lib/images';

export function CTA() {
  const primary = imageById('backpack');
  const secondary = imageById('bicycle');
  const tertiary = imageById('coffee');

  return (
    <section id="cta" className="relative overflow-hidden pb-20 pt-4 md:pb-28">
      <div className="container">
        <Reveal>
          <div className="relative overflow-hidden rounded-24 border border-ink/10 bg-butter">
            <div
              aria-hidden
              className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.85),transparent_68%)] blur-xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-32 right-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle_at_center,rgba(207,195,255,0.55),transparent_68%)] blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(to_right,rgba(17,17,17,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.05)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
            />

            <div className="relative grid gap-10 p-7 md:p-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-14">
              <div>
                <h2 className="display mt-2 text-[clamp(1.7rem,3.2vw,2.85rem)] text-ink">
                  Find and organize
                  <br />
                  what you can’t describe.
                </h2>
                <p className="mt-5 max-w-lg text-[14px] leading-6 text-ink/60 md:text-[15px] md:leading-7">
                  Explore how natural-language search and automated attribute-based grouping can
                  transform how you discover, cluster, and export image collections.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link href="/dashboard" className="button-primary">
                    Explore VisualFind
                    <ArrowUpRight size={16} />
                  </Link>
                  <a href="#grouping" className="button-secondary">
                    <FolderArchive size={16} />
                    Explore Grouping & ZIP
                  </a>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.1em] text-ink/40">
                  <PlayCircle size={13} />
                  Demo runs locally
                  <span className="h-1 w-1 rounded-full bg-ink/20" />
                  Sample imagery only
                  <span className="h-1 w-1 rounded-full bg-ink/20" />
                  No sign-up
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[420px]">
                <TiltCard max={7} className="relative aspect-[4/3]">
                  <div className="absolute left-0 top-6 w-[64%] rotate-[-6deg]">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-12 border-2 border-white bg-white shadow-lift">
                      <Image
                        src={unsplash(primary.photo, 800)}
                        alt={primary.alt}
                        fill
                        sizes="300px"
                        className="object-cover"
                      />
                      <BoundingBoxes boxes={primary.objects} compact />
                    </div>
                  </div>

                  <div className="absolute right-0 top-0 w-[52%] rotate-[7deg]">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-12 border-2 border-white bg-white shadow-lift">
                      <Image
                        src={unsplash(secondary.photo, 700)}
                        alt={secondary.alt}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                      <BoundingBoxes boxes={secondary.objects} compact tone="ivory" />
                    </div>
                  </div>

                  <div className="absolute bottom-0 right-8 w-[46%] rotate-[-3deg]">
                    <div className="relative aspect-square overflow-hidden rounded-12 border-2 border-white bg-white shadow-lift">
                      <Image
                        src={unsplash(tertiary.photo, 600)}
                        alt={tertiary.alt}
                        fill
                        sizes="220px"
                        className="object-cover"
                      />
                      <BoundingBoxes boxes={tertiary.objects} compact />
                    </div>
                  </div>

                  <div className="absolute bottom-8 left-0 z-30 rounded-pill border border-ink/10 bg-white/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink/60 shadow-sm backdrop-blur">
                    3 highlights · 3 images
                  </div>
                </TiltCard>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
