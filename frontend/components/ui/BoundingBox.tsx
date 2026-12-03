'use client';

import type { VisualBox } from '@/lib/images';

type BoundingBoxesProps = {
  boxes: VisualBox[];
  compact?: boolean;
  tone?: 'banana' | 'ivory' | 'mint';
};

const toneMap = {
  banana: {
    border: 'border-banana',
    label: 'bg-banana text-ink',
  },
  ivory: {
    border: 'border-ivory',
    label: 'bg-ivory text-ink',
  },
  mint: {
    border: 'border-mint',
    label: 'bg-mint text-ink',
  },
};

export function BoundingBoxes({ boxes, compact = false, tone = 'banana' }: BoundingBoxesProps) {
  const palette = toneMap[tone];

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {boxes.map((box, index) => (
        <div
          key={`${box.label}-${index}`}
          className="absolute animate-box-in"
          style={{
            left: `${box.x}%`,
            top: `${box.y}%`,
            width: `${box.w}%`,
            height: `${box.h}%`,
            animationDelay: `${index * 110}ms`,
          }}
        >
          <span
            className={`absolute inset-0 rounded-[5px] border-2 ${palette.border} shadow-[0_0_0_1px_rgba(17,17,17,0.35),0_6px_18px_-6px_rgba(17,17,17,0.5)]`}
          />
          <span
            className={`absolute left-1.5 top-1.5 max-w-[90%] truncate rounded-[4px] px-1.5 ${
              compact ? 'py-0 text-[9px] leading-[16px]' : 'py-0.5 text-[10px] leading-[16px]'
            } font-semibold uppercase tracking-[0.08em] ${palette.label}`}
          >
            {box.label}
          </span>
        </div>
      ))}
    </div>
  );
}
