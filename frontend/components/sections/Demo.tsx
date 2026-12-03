'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ArrowRight,
  Upload,
  X,
  Check,
  Minus,
  ScanSearch,
  SearchX,
  Info,
  Trash2,
} from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { BoundingBoxes } from '@/components/ui/BoundingBox';
import {
  demoExamples,
  demoImages,
  imageById,
  matchImages,
  parseConditions,
  unsplash,
  type DemoCondition,
  type MatchResult,
  type VisualImage,
} from '@/lib/images';

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 py-2 text-left"
    >
      <span className="text-[12.5px] font-medium text-ink/65">{label}</span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
          checked ? 'bg-ink' : 'bg-ink/15'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-[18px]' : 'translate-x-0.5'
          }`}
        />
      </span>
    </button>
  );
}

function ConditionPill({ condition }: { condition: DemoCondition }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${
        condition.positive
          ? 'bg-mint/70 text-forest ring-1 ring-forest/15'
          : 'bg-watermelon/10 text-watermelon ring-1 ring-watermelon/20'
      }`}
    >
      {condition.positive ? <Check size={10} /> : <X size={10} />}
      {condition.label}
    </span>
  );
}

export function Demo() {
  const [query, setQuery] = useState(demoExamples[0].query);
  const [submitted, setSubmitted] = useState(demoExamples[0].query);
  const [activeExample, setActiveExample] = useState<string | null>(demoExamples[0].id);
  const [showBoxes, setShowBoxes] = useState(true);
  const [exactOnly, setExactOnly] = useState(false);
  const [minScore, setMinScore] = useState(0);
  const [selected, setSelected] = useState<VisualImage | null>(null);
  const [upload, setUpload] = useState<{ url: string; name: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const conditions = useMemo(() => parseConditions(submitted), [submitted]);
  const positiveCount = conditions.filter((condition) => condition.positive).length;

  const allResults = useMemo(
    () => matchImages(demoImages, conditions, exactOnly),
    [conditions, exactOnly]
  );

  const results = useMemo(
    () => allResults.filter((result) => result.score >= minScore),
    [allResults, minScore]
  );

  const focus: MatchResult | null = results[0] ?? null;

  useEffect(() => {
    return () => {
      if (upload) URL.revokeObjectURL(upload.url);
    };
  }, [upload]);

  useEffect(() => {
    if (!selected) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  const runSearch = (value: string) => {
    setSubmitted(value);
    setActiveExample(null);
    setSelected(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    runSearch(query);
  };

  const useExample = (example: (typeof demoExamples)[number]) => {
    setQuery(example.query);
    setSubmitted(example.query);
    setActiveExample(example.id);
    setSelected(null);
  };

  const handleFile = (file: File | null | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    setUpload({ url: URL.createObjectURL(file), name: file.name });
  };

  const selectedConditions = selected
    ? {
        matched: conditions.filter(
          (condition) => condition.positive && selected.tags.includes(condition.key)
        ),
        unmatched: conditions.filter(
          (condition) => condition.positive && !selected.tags.includes(condition.key)
        ),
        excluded: conditions.filter(
          (condition) => !condition.positive && selected.tags.includes(condition.key)
        ),
      }
    : null;

  return (
    <section id="demo" className="section">
      <div className="container">
        <SectionHeading
          align="center"
          title={
            <>
              Try a search.
              <br />
              See the evidence.
            </>
          }
          description="Type a query or pick an example. Queries are parsed into condition chips and matched against sample image tags, with illustrative object highlights shown for every result."
        />

        <Reveal delay={0.18} className="mt-4 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-pill border border-line bg-white/60 px-3.5 py-2 text-[11px] font-medium text-ink/50 backdrop-blur">
            <Info size={13} />
            Interactive frontend demonstration using predefined sample data. Real AI-powered image indexing and search are not connected yet.
          </span>
        </Reveal>

        <Reveal delay={0.22} className="mt-8">
          <div className="overflow-hidden rounded-24 border border-line bg-white/55 shadow-soft backdrop-blur-md">
            <div className="grid lg:grid-cols-[380px_1fr]">
              {/* Controls */}
              <aside className="border-b border-line bg-white/45 p-5 md:p-6 lg:border-b-0 lg:border-r">
                <form onSubmit={handleSubmit}>
                  <label
                    htmlFor="visualfind-query"
                    className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40"
                  >
                    Natural-language query
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-12 border border-line bg-white p-1.5 shadow-sm focus-within:border-ink/25 focus-within:ring-2 focus-within:ring-ink/10">
                    <Search size={16} className="ml-2 shrink-0 text-ink/35" />
                    <input
                      id="visualfind-query"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Find images containing…"
                      className="h-9 min-w-0 flex-1 bg-transparent text-[13px] font-medium text-ink placeholder:text-ink/30 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Run search"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-8 bg-ink text-ivory transition-colors hover:bg-black"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </form>

                <div className="mt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                    Example searches
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {demoExamples.map((example) => {
                      const isActive = activeExample === example.id;
                      return (
                        <button
                          key={example.id}
                          type="button"
                          onClick={() => useExample(example)}
                          className={`flex w-full items-start gap-2 rounded-10 border px-3 py-2.5 text-left text-[12px] leading-5 transition-all duration-200 ${
                            isActive
                              ? 'border-ink/20 bg-banana/50 text-ink'
                              : 'border-transparent bg-ink/[0.025] text-ink/60 hover:border-line hover:bg-white hover:text-ink'
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                              isActive ? 'bg-ink' : 'bg-ink/25'
                            }`}
                          />
                          {example.query}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                    Reference image
                  </p>
                  {upload ? (
                    <div className="mt-2 flex items-center gap-3 rounded-12 border border-line bg-white p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={upload.url}
                        alt="Uploaded reference"
                        className="h-12 w-12 shrink-0 rounded-8 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium text-ink">{upload.name}</p>
                        <p className="text-[10px] text-ink/45">Preview only · image similarity search is not connected</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setUpload(null)}
                        aria-label="Remove reference image"
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-8 text-ink/45 transition-colors hover:bg-ink/[0.05] hover:text-ink"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="reference-upload"
                      onDragOver={(event) => {
                        event.preventDefault();
                        setDragging(true);
                      }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={(event) => {
                        event.preventDefault();
                        setDragging(false);
                        handleFile(event.dataTransfer.files?.[0]);
                      }}
                      className={`mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-12 border border-dashed px-4 py-5 text-center transition-colors ${
                        dragging
                          ? 'border-ink/40 bg-banana/30'
                          : 'border-ink/15 bg-ink/[0.02] hover:border-ink/30 hover:bg-white'
                      }`}
                    >
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink/50 shadow-sm">
                        <Upload size={14} />
                      </span>
                      <span className="text-[11.5px] font-medium text-ink/60">
                        Drop an image or click to browse
                      </span>
                      <span className="text-[10px] text-ink/35">
                        Illustrative preview — real image similarity search is not connected yet
                      </span>
                    </label>
                  )}
                  <input
                    id="reference-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => handleFile(event.target.files?.[0])}
                  />
                </div>

                <div className="mt-5 border-t border-line pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                    Filters
                  </p>
                  <div className="mt-1">
                    <Toggle checked={showBoxes} onChange={setShowBoxes} label="Show illustrative highlights" />
                    <Toggle
                      checked={exactOnly}
                      onChange={setExactOnly}
                      label="Exact matches only"
                    />
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="min-match"
                        className="text-[12.5px] font-medium text-ink/65"
                      >
                        Minimum condition match
                      </label>
                      <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[10px] font-semibold text-ink/60">
                        {minScore}%
                      </span>
                    </div>
                    <input
                      id="min-match"
                      type="range"
                      min={0}
                      max={100}
                      step={25}
                      value={minScore}
                      onChange={(event) => setMinScore(Number(event.target.value))}
                      className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink/10 accent-ink"
                    />
                  </div>
                </div>

                <p className="mt-5 rounded-10 bg-ink/[0.03] p-3 text-[10.5px] leading-5 text-ink/45">
                  Condition parsing, tag matching and sample highlights are evaluated locally in
                  the browser against predefined sample data. Real AI models and indexing backends
                  are not connected.
                </p>
              </aside>

              {/* Results */}
              <div className="p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                      Sample collection
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-ink/60">
                      <span className="text-ink">{results.length}</span> of {demoImages.length} images
                      · sorted by condition match
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {conditions.length > 0 ? (
                      conditions.map((condition) => (
                        <ConditionPill key={`${condition.key}-${condition.positive}`} condition={condition} />
                      ))
                    ) : (
                      <span className="text-[11px] text-ink/40">No conditions parsed</span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  {results.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                      {results.map((result, index) => (
                        <motion.button
                          key={result.image.id}
                          type="button"
                          onClick={() => setSelected(result.image)}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.4,
                            delay: Math.min(index * 0.03, 0.3),
                            ease: [0.23, 1, 0.32, 1],
                          }}
                          className="group relative overflow-hidden rounded-12 border border-line bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-soft"
                        >
                          <div className="relative aspect-[4/3] overflow-hidden bg-ink/5">
                            <Image
                              src={unsplash(result.image.photo, 700)}
                              alt={result.image.alt}
                              fill
                              sizes="(max-width: 640px) 45vw, (max-width: 1280px) 30vw, 240px"
                              className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.05]"
                            />
                            {showBoxes ? (
                              <BoundingBoxes boxes={result.image.objects} compact />
                            ) : null}
                            <span className="absolute right-2 top-2 z-20 rounded-full bg-ink/80 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-ivory backdrop-blur">
                              {result.score}% Condition Match
                            </span>
                            <span className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-1.5 bg-gradient-to-t from-ink/70 to-transparent pb-2 pt-8 text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                              <ScanSearch size={12} />
                              Inspect result
                            </span>
                          </div>
                          <div className="p-3">
                            <p className="line-clamp-1 text-[12px] font-medium text-ink">
                              {result.image.alt}
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {result.matched.slice(0, 3).map((condition) => (
                                <span
                                  key={condition.key}
                                  className="rounded-full bg-mint/60 px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.06em] text-forest"
                                >
                                  {condition.label}
                                </span>
                              ))}
                              {result.unmatched.length > 0 ? (
                                <span className="rounded-full bg-ink/[0.05] px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.06em] text-ink/40">
                                  +{result.unmatched.length} missing
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-16 border border-dashed border-ink/15 bg-white/40 px-6 py-10 text-center">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-ink/[0.05] text-ink/40">
                        <SearchX size={20} />
                      </span>
                      <p className="mt-3 text-sm font-medium text-ink">No images satisfy this set</p>
                      <p className="mt-1 max-w-xs text-[12px] leading-5 text-ink/50">
                        Try relaxing the minimum match, turning off exact matches, or removing one
                        of the conditions.
                      </p>
                      <button
                        type="button"
                        onClick={() => useExample(demoExamples[0])}
                        className="button-secondary mt-4 h-9 px-4 text-[12px]"
                      >
                        Reset to example
                      </button>
                    </div>
                  )}
                </div>

                {/* Condition report */}
                <div className="mt-5 rounded-16 border border-line bg-white/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ScanSearch size={14} className="text-ink/40" />
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/45">
                        Condition report · top result
                      </p>
                    </div>
                    {focus ? (
                      <p className="text-[10px] font-medium text-ink/40">
                        {focus.image.alt}
                      </p>
                    ) : null}
                  </div>

                  {focus ? (
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-forest">
                          Matched
                        </p>
                        <ul className="mt-1.5 space-y-1">
                          {focus.matched.length > 0 ? (
                            focus.matched.map((condition) => (
                              <li
                                key={condition.key}
                                className="flex items-center gap-1.5 text-[11.5px] font-medium capitalize text-ink/70"
                              >
                                <Check size={11} className="text-forest" />
                                {condition.label}
                              </li>
                            ))
                          ) : (
                            <li className="text-[11px] text-ink/35">None</li>
                          )}
                        </ul>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink/40">
                          Not matched
                        </p>
                        <ul className="mt-1.5 space-y-1">
                          {focus.unmatched.length > 0 ? (
                            focus.unmatched.map((condition) => (
                              <li
                                key={condition.key}
                                className="flex items-center gap-1.5 text-[11.5px] font-medium capitalize text-ink/50"
                              >
                                <Minus size={11} className="text-ink/30" />
                                {condition.label}
                              </li>
                            ))
                          ) : (
                            <li className="text-[11px] text-ink/35">None</li>
                          )}
                        </ul>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-watermelon">
                          Excluded
                        </p>
                        <ul className="mt-1.5 space-y-1">
                          {conditions.filter((condition) => !condition.positive).length > 0 ? (
                            conditions
                              .filter((condition) => !condition.positive)
                              .map((condition) => (
                                <li
                                  key={condition.key}
                                  className="flex items-center gap-1.5 text-[11.5px] font-medium capitalize text-ink/50"
                                >
                                  <X size={11} className="text-watermelon" />
                                  {condition.label}
                                </li>
                              ))
                          ) : (
                            <li className="text-[11px] text-ink/35">None</li>
                          )}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-[11.5px] text-ink/40">
                      Run a search to see how conditions are matched.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Preview modal with condition side panel */}
      <AnimatePresence>
        {selected ? (
          <motion.div
            key="demo-preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/70 p-3 backdrop-blur-md md:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`Preview: ${selected.alt}`}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="relative grid max-h-[92vh] w-full max-w-5xl grid-cols-1 overflow-auto rounded-16 bg-eggshell shadow-lift md:grid-cols-[1.3fr_0.9fr]"
            >
              <button
                ref={closeRef}
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close preview"
                className="absolute right-3 top-3 z-30 grid h-9 w-9 place-items-center rounded-full bg-ink/80 text-ivory backdrop-blur transition-colors hover:bg-ink"
              >
                <X size={16} />
              </button>

              <div className="relative aspect-[4/3] w-full bg-ink">
                <Image
                  src={unsplash(selected.photo, 1400)}
                  alt={selected.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-cover"
                />
                <BoundingBoxes boxes={selected.objects} />
                <span className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory backdrop-blur">
                  <ScanSearch size={12} />
                  Sample result
                </span>
              </div>

              <div className="flex flex-col gap-5 p-6 md:p-7">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                    Illustrative Object Highlights
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.objects.map((object, index) => (
                      <span
                        key={`${object.label}-${index}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium capitalize text-ink/70"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-banana ring-1 ring-ink/20" />
                        {object.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                    Condition report
                  </p>
                  <div className="mt-2 space-y-2">
                    {selectedConditions?.matched.map((condition) => (
                      <div
                        key={`m-${condition.key}`}
                        className="flex items-center justify-between rounded-8 border border-forest/15 bg-mint/30 px-3 py-2"
                      >
                        <span className="flex items-center gap-2 text-[12px] font-medium capitalize text-ink/75">
                          <Check size={12} className="text-forest" />
                          {condition.label}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-forest">
                          Matched
                        </span>
                      </div>
                    ))}
                    {selectedConditions?.unmatched.map((condition) => (
                      <div
                        key={`u-${condition.key}`}
                        className="flex items-center justify-between rounded-8 border border-line bg-white/60 px-3 py-2"
                      >
                        <span className="flex items-center gap-2 text-[12px] font-medium capitalize text-ink/50">
                          <Minus size={12} className="text-ink/30" />
                          {condition.label}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink/35">
                          Not found
                        </span>
                      </div>
                    ))}
                    {selectedConditions?.excluded.map((condition) => (
                      <div
                        key={`x-${condition.key}`}
                        className="flex items-center justify-between rounded-8 border border-watermelon/20 bg-watermelon/10 px-3 py-2"
                      >
                        <span className="flex items-center gap-2 text-[12px] font-medium capitalize text-ink/60">
                          <X size={12} className="text-watermelon" />
                          {condition.label}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-watermelon">
                          Excluded
                        </span>
                      </div>
                    ))}
                    {selectedConditions &&
                    selectedConditions.matched.length === 0 &&
                    selectedConditions.unmatched.length === 0 &&
                    selectedConditions.excluded.length === 0 ? (
                      <p className="text-[11.5px] text-ink/40">No conditions parsed.</p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                    Visual attributes
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.tags.map((tag) => (
                      <span key={tag} className="badge-light capitalize">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-auto rounded-8 bg-ink/[0.04] p-3 text-[10.5px] leading-5 text-ink/50">
                  Illustrative preview. Object highlights, bounding boxes and visual attributes
                  belong to the predefined sample data used in this frontend demonstration. Real AI
                  detection is not connected.
                </p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
