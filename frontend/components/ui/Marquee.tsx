'use client';

import Image from 'next/image';
import type { VisualImage } from '@/lib/images';
import { unsplash } from '@/lib/images';

type MarqueeProps = {
  items: VisualImage[];
  direction?: 'left' | 'right';
  speed?: number;
  className?: string;
};

export function Marquee({ items, direction = 'left', speed = 48, className = '' }: MarqueeProps) {
  // Duplicating items creates the exact 2-part track for a seamless 0% -> -50% infinite loop
  const duplicated = [...items, ...items];

  return (
    <div
      className={`marquee mask-fade-x relative w-full overflow-hidden select-none ${className}`}
      aria-label="Visual search sample images"
    >
      <div
        className="marquee-track flex gap-4 pr-4 will-change-transform"
        style={{
          animation: `marquee-${direction} ${speed}s linear infinite`,
        }}
      >
        {duplicated.map((image, index) => (
          <figure
            key={`${image.id}-${index}`}
            aria-hidden={index >= items.length}
            className="group relative h-[155px] w-[230px] shrink-0 overflow-hidden rounded-16 border border-line bg-white shadow-sm transition-transform duration-300 hover:scale-[1.03] md:h-[195px] md:w-[290px]"
          >
            <Image
              src={unsplash(image.photo, 700)}
              alt={image.alt}
              fill
              sizes="(max-width: 768px) 230px, 290px"
              className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.08]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            
            {/* Tag Badge on bottom-left - shows "DOG" on the pug photo as seen in the reference screenshot, and on hover for all */}
            {image.tags?.[0] && (
              <figcaption
                className={`absolute bottom-3 left-3 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] shadow-sm transition-all duration-300 ${
                  image.id === 'dog'
                    ? 'bg-ivory text-ink opacity-100'
                    : 'bg-ivory/95 text-ink opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0'
                }`}
              >
                {image.tags[0]}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </div>
  );
}
