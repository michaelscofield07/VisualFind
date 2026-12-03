'use client';

import Image from 'next/image';
import { dashImageSrc, type DashImage } from '@/lib/dashboard';
import { cn } from './ui';

export function DashboardImage({
  image,
  width = 900,
  sizes,
  className,
  priority = false,
}: {
  image: DashImage;
  width?: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const src = dashImageSrc(image, width);

  if (!src) {
    return <div className={cn('h-full w-full bg-dash-soft', className)} aria-hidden />;
  }

  if (image.source === 'upload') {
    // Local object URLs are previewed with a plain img; next/image cannot
    // optimise them and they never leave the browser.
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={image.description}
        loading={priority ? 'eager' : 'lazy'}
        className={cn('h-full w-full object-cover', className)}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={image.description}
      fill
      priority={priority}
      sizes={sizes ?? '(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw'}
      className={cn('object-cover', className)}
    />
  );
}
