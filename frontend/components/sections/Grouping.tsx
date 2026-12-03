'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  SlidersHorizontal,
  FolderArchive,
  Download,
  Info,
  CheckCircle2,
  XCircle,
  Layers,
  Split,
  FileArchive,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { TiltCard } from '@/components/ui/TiltCard';
import { sampleGroupingDataset, unsplash, type GroupingGroup } from '@/lib/images';

export function Grouping() {
  const [mode, setMode] = useState<'overlapping' | 'exclusive'>('overlapping');
  const [selectedGroup, setSelectedGroup] = useState<string>('bat');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeGroups =
    mode === 'overlapping'
      ? sampleGroupingDataset.overlapping
      : sampleGroupingDataset.exclusive;

  const currentGroupData =
    activeGroups.find((g) => g.id === selectedGroup) || activeGroups[0];

  const handleSimulatedDownload = (filename: string, count: number) => {
    setToastMessage(`Simulated ZIP preview: ${filename} (${count} images). Backend ZIP generator is planned.`);
    setTimeout(() => setToastMessage(null), 3800);
  };

  return (
    <section id="grouping" className="section relative overflow-hidden bg-white/40 border-t border-line">
      {/* Background radial atmosphere */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-20 top-1/4 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,247,133,0.3),transparent_70%)] blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-1/4 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(183,246,153,0.25),transparent_70%)] blur-2xl"
      />

      <div className="container relative">
        <SectionHeading
          align="center"
          title={
            <>
              From thousands of images
              <br />
              to perfectly organized collections.
            </>
          }
          description="Let VisualFind analyse your image collection, identify visual attributes and automatically organize images into meaningful groups — with automated ZIP export for each category."
        />

        {/* Disclaimer banner */}
        <Reveal delay={0.15} className="mt-4 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-pill border border-line bg-white/75 px-3.5 py-1.5 text-[11px] font-medium text-ink/55 shadow-xs backdrop-blur">
            <Info size={13} className="text-forest" />
            Conceptual product demonstration using a 500-image sports equipment sample set · AI grouping & ZIP generation are planned
          </span>
        </Reveal>

        {/* 4-Step Workflow Grid */}
        <div className="mt-12">
          <p className="text-center text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink/40 mb-5">
            Automated Grouping Workflow
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Step 1 */}
            <Reveal delay={0.06}>
              <div className="h-full rounded-16 border border-line bg-white/80 p-5 shadow-xs transition-all hover:border-ink/20">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-12 bg-butter text-ink">
                    <UploadCloud size={18} />
                  </span>
                  <span className="font-mono text-[11px] font-bold text-ink/30">01</span>
                </div>
                <h3 className="mt-4 font-display text-[16px] font-semibold text-ink">
                  Upload Collection
                </h3>
                <p className="mt-1.5 text-[12px] leading-5 text-ink/60">
                  Ingest a mixed batch of hundreds or thousands of raw, uncurated images without prior tags.
                </p>
                <div className="mt-4 rounded-10 border border-line/80 bg-eggshell/60 px-3 py-2 text-[11px] text-ink/60">
                  <span className="font-semibold text-ink">Sample:</span> 500 mixed equipment photos
                </div>
              </div>
            </Reveal>

            {/* Step 2 */}
            <Reveal delay={0.12}>
              <div className="h-full rounded-16 border border-line bg-white/80 p-5 shadow-xs transition-all hover:border-ink/20">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-12 bg-lilac/50 text-ink">
                    <SlidersHorizontal size={18} />
                  </span>
                  <span className="font-mono text-[11px] font-bold text-ink/30">02</span>
                </div>
                <h3 className="mt-4 font-display text-[16px] font-semibold text-ink">
                  Define Grouping Criteria
                </h3>
                <p className="mt-1.5 text-[12px] leading-5 text-ink/60">
                  Specify objects, attributes or co-occurrence conditions using natural language.
                </p>
                <div className="mt-4 flex flex-wrap gap-1">
                  {sampleGroupingDataset.criteria.map((c) => (
                    <span
                      key={c.text}
                      className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.05em] ${
                        c.type === 'include'
                          ? 'bg-mint/70 text-forest'
                          : 'bg-watermelon/15 text-watermelon'
                      }`}
                    >
                      {c.type === 'include' ? '+' : '−'} {c.text}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Step 3 */}
            <Reveal delay={0.18}>
              <div className="h-full rounded-16 border border-line bg-white/80 p-5 shadow-xs transition-all hover:border-ink/20">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-12 bg-mint/50 text-ink">
                    <Sparkles size={18} />
                  </span>
                  <span className="font-mono text-[11px] font-bold text-ink/30">03</span>
                </div>
                <h3 className="mt-4 font-display text-[16px] font-semibold text-ink">
                  Automatic Grouping
                </h3>
                <p className="mt-1.5 text-[12px] leading-5 text-ink/60">
                  The planned engine evaluates visual features and sorts images into separate collections.
                </p>
                <div className="mt-4 rounded-10 border border-line/80 bg-eggshell/60 px-3 py-2 text-[11px] text-ink/60">
                  <span className="font-semibold text-ink">Modes:</span> Overlapping or Exclusive
                </div>
              </div>
            </Reveal>

            {/* Step 4 */}
            <Reveal delay={0.24}>
              <div className="h-full rounded-16 border border-line bg-white/80 p-5 shadow-xs transition-all hover:border-ink/20">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-12 bg-banana text-ink">
                    <FolderArchive size={18} />
                  </span>
                  <span className="font-mono text-[11px] font-bold text-ink/30">04</span>
                </div>
                <h3 className="mt-4 font-display text-[16px] font-semibold text-ink">
                  Export ZIP Files
                </h3>
                <p className="mt-1.5 text-[12px] leading-5 text-ink/60">
                  Download each organized group as an independent ZIP file ready for production pipelines.
                </p>
                <div className="mt-4 flex items-center gap-1.5 font-mono text-[10px] text-forest font-semibold">
                  <Download size={12} />
                  bat_images.zip, ball_images.zip…
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Interactive Grouping & Mode Exploration Container */}
        <Reveal delay={0.15} className="mt-14">
          <div className="overflow-hidden rounded-24 border border-line bg-white/70 p-6 shadow-soft backdrop-blur-md md:p-8">
            {/* Top Bar with Mode Switcher */}
            <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-center md:justify-between">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                  Interactive Preview · 500 Images
                </span>
                <h3 className="mt-1 font-display text-[22px] font-semibold text-ink">
                  Sports Equipment Grouping Breakdown
                </h3>
              </div>

              {/* Mode Toggle Buttons */}
              <div className="inline-flex rounded-pill border border-line bg-eggshell/80 p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('overlapping');
                    setSelectedGroup('bat');
                  }}
                  className={`flex items-center gap-2 rounded-pill px-4 py-2 text-[12px] font-semibold transition-all duration-200 ${
                    mode === 'overlapping'
                      ? 'bg-ink text-ivory shadow-xs'
                      : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  <Layers size={13} />
                  Overlapping Groups
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('exclusive');
                    setSelectedGroup('bat-only');
                  }}
                  className={`flex items-center gap-2 rounded-pill px-4 py-2 text-[12px] font-semibold transition-all duration-200 ${
                    mode === 'exclusive'
                      ? 'bg-ink text-ivory shadow-xs'
                      : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  <Split size={13} />
                  Exclusive Groups
                </button>
              </div>
            </div>

            {/* Mode Explanation Notice */}
            <div className="mt-4 flex items-start gap-3 rounded-12 border border-line bg-butter/30 p-3.5 text-[12px] leading-5 text-ink/75">
              <Info size={16} className="mt-0.5 shrink-0 text-ink/60" />
              <div>
                {mode === 'overlapping' ? (
                  <>
                    <strong className="font-semibold text-ink">Overlapping Mode:</strong> Images can belong to multiple groups if they satisfy multiple conditions. An image containing both a cricket bat and a cricket ball appears in both the Bat ZIP (126 images) and the Ball ZIP (218 images), as well as the co-occurrence collection (74 images).
                  </>
                ) : (
                  <>
                    <strong className="font-semibold text-ink">Exclusive Mode:</strong> Every image is assigned to exactly one distinct bucket (Bat only: 52 images, Ball only: 144 images, Both bat & ball: 74 images, and Neither / Other: 230 images). No duplicates across ZIP files.
                  </>
                )}
              </div>
            </div>

            {/* Results Grid & Export Cards */}
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
              {/* Left Column: Downloadable Group ZIP Cards */}
              <div className="space-y-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                  Select a generated group to inspect
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  {activeGroups.map((group) => {
                    const isSelected = selectedGroup === group.id;
                    return (
                      <div
                        key={group.id}
                        onClick={() => setSelectedGroup(group.id)}
                        className={`group relative cursor-pointer overflow-hidden rounded-16 border p-4 transition-all duration-200 ${
                          isSelected
                            ? 'border-ink bg-white shadow-soft ring-2 ring-ink/10'
                            : 'border-line bg-white/60 hover:border-ink/30 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`grid h-8 w-8 place-items-center rounded-8 border ${
                                isSelected
                                  ? 'border-ink bg-ink text-banana'
                                  : 'border-line bg-eggshell text-ink/60 group-hover:text-ink'
                              }`}
                            >
                              <FileArchive size={15} />
                            </span>
                            <div>
                              <h4 className="text-[13.5px] font-bold text-ink">{group.name}</h4>
                              <p className="font-mono text-[11px] text-ink/45">{group.filename}</p>
                            </div>
                          </div>
                          <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[10px] font-bold text-ink">
                            {group.count} imgs
                          </span>
                        </div>

                        <p className="mt-3 text-[11.5px] leading-4 text-ink/60">
                          {group.description}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-line/60 pt-3">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-forest">
                            {group.badge}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSimulatedDownload(group.filename, group.count);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-pill bg-ink/[0.06] px-3 py-1 text-[11px] font-semibold text-ink transition-colors hover:bg-banana hover:text-ink"
                          >
                            <Download size={11} />
                            Export ZIP
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Summary Table */}
                <div className="mt-5 overflow-hidden rounded-12 border border-line bg-white">
                  <table className="w-full text-left text-[12px]">
                    <thead className="border-b border-line bg-eggshell/70 font-mono text-[10px] uppercase text-ink/50">
                      <tr>
                        <th className="px-4 py-2.5">Category Group</th>
                        <th className="px-4 py-2.5">Images</th>
                        <th className="px-4 py-2.5">Export Target</th>
                        <th className="px-4 py-2.5 text-right">Criteria Match</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60 text-ink/75">
                      {activeGroups.map((g) => (
                        <tr key={g.id} className="hover:bg-eggshell/30">
                          <td className="px-4 py-2.5 font-medium text-ink">{g.name}</td>
                          <td className="px-4 py-2.5 font-bold text-forest">{g.count}</td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-ink/55">{g.filename}</td>
                          <td className="px-4 py-2.5 text-right font-medium">{g.badge}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Column: Visual Group Inspector */}
              <div className="rounded-16 border border-line bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-line pb-3.5">
                  <div>
                    <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-forest">
                      Group Inspector · {currentGroupData.name}
                    </span>
                    <h4 className="mt-0.5 text-[15px] font-bold text-ink">
                      {currentGroupData.filename}
                    </h4>
                  </div>
                  <span className="rounded-full bg-forest/10 px-2.5 py-1 text-[10.5px] font-bold text-forest">
                    {currentGroupData.count} of 500 images
                  </span>
                </div>

                <p className="mt-3 text-[12px] text-ink/65">
                  {currentGroupData.description}. In production, this collection would be packaged with structured metadata and exported as a clean directory archive.
                </p>

                {/* Simulated Thumbnail Gallery for Selected Group */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {currentGroupData.previewPhotos.map((photo, index) => (
                    <div
                      key={`${photo}-${index}`}
                      className="group/thumb relative aspect-square overflow-hidden rounded-10 border border-line bg-eggshell shadow-xs"
                    >
                      <Image
                        src={unsplash(photo, 400)}
                        alt={`${currentGroupData.name} preview thumbnail`}
                        fill
                        sizes="140px"
                        className="object-cover transition-transform duration-500 group-hover/thumb:scale-105"
                      />
                      <span className="absolute bottom-1 right-1 rounded-full bg-ink/70 px-1.5 py-0.5 text-[8px] font-semibold text-ivory">
                        sample
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-12 border border-line/80 bg-eggshell/50 p-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[12px] font-semibold text-ink">{currentGroupData.filename}</p>
                      <p className="text-[10px] text-ink/45">
                        {currentGroupData.count} images · ZIP archive export
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleSimulatedDownload(currentGroupData.filename, currentGroupData.count)
                      }
                      className="button-primary h-9 px-4 text-[12px]"
                    >
                      <Download size={13} />
                      Export Group ZIP
                    </button>
                  </div>
                </div>

                <p className="mt-4 text-center text-[10px] text-ink/35">
                  Illustrative sample results. Real AI image analysis and automated packaging are planned.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Floating simulated toast feedback */}
        <AnimatePresence>
          {toastMessage ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed bottom-6 right-6 z-[100] max-w-sm rounded-12 border border-ink/20 bg-ink px-4 py-3 text-[12px] font-medium text-ivory shadow-lift"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-mint shrink-0" />
                <span>{toastMessage}</span>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}
