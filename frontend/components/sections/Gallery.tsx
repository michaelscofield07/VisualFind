'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ScanSearch } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { BoundingBoxes } from '@/components/ui/BoundingBox';
import { Lightbox } from '@/components/ui/Lightbox';
import { galleryImages, unsplash, type VisualImage } from '@/lib/images';

const filters = [
  { key: 'all', label: 'All images' },
  { key: 'backpack', label: 'Backpack' },
  { key: 'bicycle', label: 'Bicycle' },
  { key: 'person', label: 'People' },
  { key: 'coffee', label: 'Coffee' },
  { key: 'camera', label: 'Camera' },
  { key: 'watch', label: 'Watch' },
];

function aspectFor(image: VisualImage) {
  if (image.height > image.width * 1.15) return 'aspect-[3/4]';
  if (image.width > image.height * 1.15) return 'aspect-[4/3]';
  return 'aspect-square';
}

export function Gallery() {
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<VisualImage | null>(null);

  const visible = useMemo(() => {
    if (filter === 'all') return galleryImages;
    return galleryImages.filter((image) => image.tags.includes(filter));
  }, [filter]);

  return (
    <section id="gallery" className="section relative overflow-hidden bg-ivory/60">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-24 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(207,195,255,0.42),transparent_68%)] blur-2xl"
      />
      <div className="container relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            title={
              <>
                Results that look
                <br />
                like a gallery.
              </>
            }
            description="A visual search engine should feel visual. These sample images show how objects, attributes and illustrative annotations can sit together without turning the page into a spreadsheet."
          />
          <Reveal delay={0.18} className="shrink-0">
            <p className="max-w-[220px] text-[11px] leading-5 text-ink/40">
              Hover or tap an image to reveal illustrative annotations. Select any image to inspect
              its sample highlights.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-8 flex flex-wrap items-center gap-2">
          {filters.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                aria-pressed={active}
                className={`rounded-pill border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-200 ${
                  active
                    ? 'border-ink bg-ink text-ivory'
                    : 'border-line bg-white/60 text-ink/50 hover:border-ink/25 hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <span className="ml-auto text-[10px] font-medium uppercase tracking-[0.12em] text-ink/35">
            {visible.length} images
          </span>
        </Reveal>

        <div className="mt-6 columns-2 gap-3 md:columns-3 lg:columns-4">
          {visible.map((image) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelected(image)}
              className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-16 border border-line bg-white text-left shadow-sm transition-all duration-500 ease-smooth hover:-translate-y-1 hover:border-ink/20 hover:shadow-soft"
            >
              <div className={`relative w-full overflow-hidden ${aspectFor(image)}`}>
                <Image
                  src={unsplash(image.photo, 900)}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.06]"
                />

                <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <BoundingBoxes boxes={image.objects} compact />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                </div>

                <span className="absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-full bg-ivory/90 px-2 py-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink/70 opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                  <ScanSearch size={9} />
                  {image.objects.length} obj
                </span>

                <div className="absolute inset-x-3 bottom-3 z-20 flex translate-y-2 items-center justify-between gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="truncate rounded-full bg-ivory/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink backdrop-blur">
                    {image.tags[0]}
                  </span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-banana text-ink">
                    <ArrowUpRight size={13} />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <p className="mt-4 text-center text-[10.5px] text-ink/35">
          Sample images from the demo collection. Attributes and object highlights are illustrative annotations.
        </p>
      </div>

      <Lightbox image={selected} onClose={() => setSelected(null)} label="Gallery preview" />
    </section>
  );
}
