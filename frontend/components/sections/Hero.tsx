'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, PlayCircle, ScanSearch, Boxes, MessagesSquare, FolderArchive, FolderSync } from 'lucide-react';

const chips = [
  { icon: Boxes, label: 'Visual Search' },
  { icon: FolderSync, label: 'Attribute Grouping' },
  { icon: FolderArchive, label: 'Automated ZIP Export' },
  { icon: ScanSearch, label: 'Visual Evidence' },
];

export function Hero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const glowOne = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const glowTwo = useTransform(scrollYProgress, [0, 1], [0, -90]);

  const fadeUp = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: reduce ? undefined : { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: [0.23, 1, 0.32, 1] as const },
  });

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="grain relative min-h-[82vh] flex flex-col justify-center overflow-hidden pb-12 pt-[105px] md:pb-16 md:pt-[130px]"
    >
      {/* Background Video Layer — tuned with reduced white so the video is clearly visible */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/videos/visualfind-hero-poster.jpg"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          className="h-full w-full object-cover opacity-[0.80] md:opacity-[0.86] scale-[1.03]"
        >
          <source src="/videos/visualfind-hero.mp4" type="video/mp4" />
        </video>
        {/* Soft atmospheric gradient overlays - tuned down whiteness */}
        <div className="absolute inset-0 bg-gradient-to-b from-eggshell/25 via-transparent to-eggshell/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(252,250,247,0.30)_85%)]" />
      </div>

      {/* Atmospheric radial blur accents */}
      <motion.div
        aria-hidden
        style={{ y: reduce ? 0 : glowOne }}
        className="pointer-events-none absolute -left-[15%] -top-[10%] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,247,133,0.35),rgba(255,247,133,0)_68%)] blur-2xl"
      />
      <motion.div
        aria-hidden
        style={{ y: reduce ? 0 : glowTwo }}
        className="pointer-events-none absolute -right-[12%] top-[2%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle_at_center,rgba(207,195,255,0.25),rgba(207,195,255,0)_68%)] blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[8%] left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(183,246,153,0.2),rgba(183,246,153,0)_70%)] blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.25] [background-image:linear-gradient(to_right,rgba(17,17,17,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.045)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
      />

      {/* Foreground Content */}
      <div className="container relative z-10 my-auto">
        <div className="mx-auto max-w-4xl text-center">
          <motion.h1
            {...fadeUp(0)}
            className="display text-[clamp(2.3rem,7vw,4.9rem)] text-ink"
          >
            Find anything.
            <br />
            Across <span className="search-underline">every image.</span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.08)}
            className="mx-auto mt-6 max-w-2xl text-[15.5px] leading-7 text-body/90 md:text-[17.5px] md:leading-8 font-medium"
          >
            An AI-powered visual search and image organization platform that helps users discover,
            categorize and organize large image collections using natural-language queries and
            visual attributes.
          </motion.p>

          <motion.div
            {...fadeUp(0.16)}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link href="/dashboard" className="button-primary w-full sm:w-auto shadow-lift">
              Explore VisualFind
              <ArrowUpRight size={16} />
            </Link>
            <a href="#grouping" className="button-secondary w-full sm:w-auto bg-white/80 backdrop-blur-md">
              <FolderArchive size={16} />
              Explore Grouping & ZIP
            </a>
          </motion.div>

          {/* Chips in foreground */}
          <motion.div
            {...fadeUp(0.24)}
            className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
          >
            {chips.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-pill border border-line bg-white/85 px-4 py-2 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-ink/80 shadow-sm backdrop-blur"
              >
                <Icon size={13} className="text-forest" />
                {label}
              </span>
            ))}
          </motion.div>

          <motion.p {...fadeUp(0.3)} className="mt-5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink/45">
            Image search first · video support planned
          </motion.p>
        </div>
      </div>
    </section>
  );
}
