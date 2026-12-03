'use client';

import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  dark?: boolean;
  className?: string;
};

export function SectionHeading({
  title,
  description,
  align = 'left',
  dark = false,
  className = '',
}: SectionHeadingProps) {
  const centered = align === 'center';

  return (
    <div
      className={`${centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}
    >
      <Reveal delay={0}>
        <h2
          className={`display text-[clamp(2.05rem,4.4vw,3.55rem)] ${
            dark ? 'text-ivory' : 'text-ink'
          }`}
        >
          {title}
        </h2>
      </Reveal>
      {description ? (
        <Reveal delay={0.08}>
          <p
            className={`mt-5 text-[15px] leading-7 md:text-base ${
              centered ? 'mx-auto' : ''
            } max-w-2xl ${dark ? 'text-ivory/60' : 'text-body/75'}`}
          >
            {description}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
