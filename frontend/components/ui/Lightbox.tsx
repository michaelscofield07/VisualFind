'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ScanSearch } from 'lucide-react';
import type { VisualImage } from '@/lib/images';
import { unsplash } from '@/lib/images';
import { BoundingBoxes } from './BoundingBox';

type LightboxProps = {
  image: VisualImage | null;
  onClose: () => void;
  label?: string;
};

export function Lightbox({ image, onClose, label = 'Sample result' }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!image) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [image, onClose]);

  return (
    <AnimatePresence>
      {image ? (
        <motion.div
          key="lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/70 p-3 backdrop-blur-md md:p-8"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${label}: ${image.alt}`}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="relative grid max-h-[92vh] w-full max-w-5xl grid-cols-1 overflow-auto rounded-16 bg-eggshell shadow-lift md:grid-cols-[1.35fr_0.85fr]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="absolute right-3 top-3 z-30 grid h-9 w-9 place-items-center rounded-full bg-ink/80 text-ivory backdrop-blur transition-colors hover:bg-ink"
            >
              <X size={16} />
            </button>

            <div className="relative aspect-[4/3] w-full bg-ink">
              <Image
                src={unsplash(image.photo, 1400)}
                alt={image.alt}
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="object-cover"
              />
              <BoundingBoxes boxes={image.objects} />
              <div className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory backdrop-blur">
                <ScanSearch size={12} />
                {label}
              </div>
            </div>

            <div className="flex flex-col gap-6 p-6 md:p-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/45">
                  Illustrative Object Highlights
                </p>
                <ul className="mt-3 space-y-2">
                  {image.objects.map((object, index) => (
                    <li
                      key={`${object.label}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-8 border border-line bg-white/70 px-3 py-2"
                    >
                      <span className="flex items-center gap-2 text-sm font-medium capitalize text-ink">
                        <span className="h-2 w-2 rounded-full bg-banana ring-1 ring-ink/20" />
                        {object.label}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/40">
                        box {String(index + 1).padStart(2, '0')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/45">
                  Visual attributes
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {image.tags.map((tag) => (
                    <span key={tag} className="badge-light capitalize">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-auto rounded-8 bg-ink/[0.04] p-3 text-[11px] leading-5 text-ink/55">
                Illustrative preview. Bounding boxes and attributes are part of a fixed sample
                collection used by the demo — not live model output.
              </p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
