'use client';

import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

type TiltCardProps = React.HTMLAttributes<HTMLDivElement> & {
  max?: number;
  glare?: boolean;
  scale?: number;
};

export function TiltCard({
  children,
  className = '',
  max = 6,
  glare = true,
  scale = 1.01,
  style,
  ...props
}: TiltCardProps) {
  const reduce = useReducedMotion();
  const frame = useRef<number | null>(null);
  const [transform, setTransform] = useState(
    'perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)'
  );
  const [glow, setGlow] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - py) * max * 2;
    const rotateY = (px - 0.5) * max * 2;

    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      setTransform(
        `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
          2
        )}deg) scale(${scale})`
      );
      setGlow({ x: px * 100, y: py * 100, opacity: 0.22 });
    });
  };

  const handleLeave = () => {
    if (frame.current) cancelAnimationFrame(frame.current);
    setTransform('perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)');
    setGlow((current) => ({ ...current, opacity: 0 }));
  };

  return (
    <div
      {...props}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={{
        ...style,
        transform,
        transition: 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1)',
        willChange: 'transform',
      }}
    >
      {children}
      {glare ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: glow.opacity,
            background: `radial-gradient(420px circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.9), transparent 62%)`,
            mixBlendMode: 'soft-light',
          }}
        />
      ) : null}
    </div>
  );
}
