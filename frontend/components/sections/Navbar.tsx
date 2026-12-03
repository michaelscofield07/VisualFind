'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

const navLinks = [
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#grouping', label: 'Image Grouping' },
  { href: '#demo', label: 'Search Demo' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#developers', label: 'Developers' },
  { href: '#roadmap', label: 'Roadmap' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('capabilities');
  const [hovered, setHovered] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.href.replace('#', '')))
      .filter(Boolean) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-[80]">
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="h-[2px] origin-left bg-banana"
      />
      <div
        className={`transition-all duration-500 ease-smooth ${
          scrolled
            ? 'border-b border-line bg-eggshell/80 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <nav className="container flex h-[68px] items-center justify-between gap-4">
          <a
            href="#hero"
            className="rounded-8 transition-opacity hover:opacity-75"
            aria-label="VisualFind home"
          >
            <Logo />
          </a>

          <div
            onMouseLeave={() => setHovered(null)}
            className="hidden items-center gap-1 rounded-pill border border-line bg-white/60 p-1 shadow-xs backdrop-blur-md lg:flex"
          >
            {navLinks.map((link) => {
              const isActive = active === link.href.replace('#', '');
              const isHovered = hovered === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onMouseEnter={() => setHovered(link.href)}
                  className={`relative rounded-pill px-3.5 py-2 text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-ink font-semibold'
                      : isHovered
                      ? 'text-ink'
                      : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  {/* Sliding hover pill indicator */}
                  {isHovered && !isActive && (
                    <motion.span
                      layoutId="nav-hover-pill"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                      className="absolute inset-0 rounded-pill bg-ink/[0.07] backdrop-blur-xs"
                    />
                  )}
                  {/* Active page section indicator */}
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-pill bg-banana shadow-xs"
                    />
                  )}
                  <span className="relative z-10 transition-transform duration-150 inline-block">
                    {link.label}
                  </span>
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="button-primary hidden h-10 px-5 text-sm sm:inline-flex shadow-sm hover:shadow-md hover:scale-[1.03] active:scale-95 transition-all duration-200"
            >
              Explore VisualFind
              <ArrowUpRight size={15} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center rounded-12 border border-line bg-white/60 text-ink backdrop-blur transition-all duration-200 hover:bg-white hover:scale-105 active:scale-95 lg:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="lg:hidden"
          >
            <div className="container">
              <div className="mt-2 rounded-16 border border-line bg-eggshell/95 p-3 shadow-soft backdrop-blur-xl">
                <div className="grid grid-cols-2 gap-1">
                  {navLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="rounded-12 px-3 py-3 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="button-primary mt-2 w-full"
                >
                  Explore VisualFind
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
