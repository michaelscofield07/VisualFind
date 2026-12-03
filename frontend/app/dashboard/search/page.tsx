'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Archive,
  ArrowRight,
  CheckSquare,
  Clock3,
  Filter,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  Upload,
  UploadCloud,
  Wand2,
  X,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImageCard } from '@/components/dashboard/ImageCard';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { SearchField } from '@/components/dashboard/SearchField';
import {
  DemoMenu,
  EmptyState,
  PageHeader,
  SkeletonGrid,
  SortMenu,
  Spinner,
  ViewToggle,
  cn,
  type ViewMode,
} from '@/components/dashboard/ui';
import {
  COLLECTIONS,
  SEARCH_ATTRIBUTES,
  SEARCH_EXAMPLES,
  SEARCH_SORT_OPTIONS,
  attributeMatches,
  queryTokenCount,
  searchDashboardImages,
  slugify,
  sortSearchHits,
  type CollectionId,
  type DashImage,
  type SearchHit,
  type SortKey,
} from '@/lib/dashboard';

const COMMON_OBJECTS = [
  'Person',
  'Dog',
  'Car',
  'Bicycle',
  'Laptop',
  'Backpack',
  'Camera',
  'Watch',
  'Coffee',
  'Ocean',
  'Desk',
];

function SearchPageFallback() {
  return (
    <div className="space-y-6">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-dash-soft" />
      <div className="h-16 animate-pulse rounded-2xl bg-dash-soft" />
      <div className="flex items-center gap-2">
        <Spinner label="Preparing search…" />
      </div>
      <SkeletonGrid count={8} />
    </div>
  );
}

function SearchPageInner() {
  const searchParams = useSearchParams();
  const { images, recents, addRecent, addGroup, addExport, toast } = useDashboard();

  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('relevance');
  const [view, setView] = useState<ViewMode>('grid');
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<SearchHit | null>(null);
  const [forceError, setForceError] = useState(false);
  const [activeCollection, setActiveCollection] = useState<CollectionId | null>(null);
  const [attributes, setAttributes] = useState<string[]>([]);
  const [selectedObjects, setSelectedObjects] = useState<string[]>([]);
  const [logicMode, setLogicMode] = useState<'AND' | 'OR'>('OR');
  const [excludeKeyword, setExcludeKeyword] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showReferenceModal, setShowReferenceModal] = useState(false);
  const [referenceImage, setReferenceImage] = useState<DashImage | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);

  const requestRef = useRef(0);
  const lastParamRef = useRef<string | null>(null);

  const runSearch = useCallback(
    (raw: string, options?: { ignoreDemoError?: boolean }) => {
      const trimmed = raw.replace(/\s+/g, ' ').trim();
      if (!trimmed && selectedObjects.length === 0) {
        setQuery('');
        setSubmitted('');
        setHits(null);
        setError(null);
        setLoading(false);
        return;
      }

      requestRef.current += 1;
      const request = requestRef.current;

      setQuery(trimmed);
      setSubmitted(trimmed || selectedObjects.join(', '));
      setHits(null);
      setError(null);
      setSelected([]);
      setPreview(null);
      setSuggestOpen(false);
      setLoading(true);

      window.setTimeout(() => {
        if (request !== requestRef.current) return;

        if (forceError && !options?.ignoreDemoError) {
          setLoading(false);
          setError(
            'The demo search service did not respond. Nothing was sent anywhere — this is a simulated failure state.'
          );
          return;
        }

        const effectiveQuery = trimmed || selectedObjects.join(' ');
        const results = searchDashboardImages(images, effectiveQuery);
        setHits(results);
        setLoading(false);
        addRecent(effectiveQuery, results.length);
      }, 700);
    },
    [images, addRecent, forceError, selectedObjects]
  );

  useEffect(() => {
    const param = searchParams.get('q') ?? '';
    if (!param.trim() || lastParamRef.current === param) return;
    lastParamRef.current = param;
    runSearch(param);
  }, [searchParams, runSearch]);

  const visibleHits = useMemo(() => {
    if (!hits) return [];
    let list = hits;

    // Collection filter
    if (activeCollection) {
      list = list.filter((hit) => hit.image.collection === activeCollection);
    }

    // Color/attribute filter
    if (attributes.length) {
      list = list.filter((hit) =>
        attributes.every((id) => {
          const attribute = SEARCH_ATTRIBUTES.find((item) => item.id === id);
          return attribute ? attributeMatches(hit.image, attribute.words) : true;
        })
      );
    }

    // Object selection filter
    if (selectedObjects.length) {
      list = list.filter((hit) => {
        const text = `${hit.image.filename} ${hit.image.description} ${hit.image.tags.join(' ')}`.toLowerCase();
        if (logicMode === 'AND') {
          return selectedObjects.every((obj) => text.includes(obj.toLowerCase()));
        }
        return selectedObjects.some((obj) => text.includes(obj.toLowerCase()));
      });
    }

    // NOT condition exclusion
    if (excludeKeyword.trim()) {
      const term = excludeKeyword.trim().toLowerCase();
      list = list.filter((hit) => {
        const text = `${hit.image.filename} ${hit.image.description} ${hit.image.tags.join(' ')}`.toLowerCase();
        return !text.includes(term);
      });
    }

    return sortSearchHits(list, sort);
  }, [hits, sort, activeCollection, attributes, selectedObjects, logicMode, excludeKeyword]);

  const suggestions = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (term.length < 2) return [];
    const pool = [...SEARCH_EXAMPLES, ...recents.map((recent) => recent.query)];
    return pool
      .filter((value, index) => pool.indexOf(value) === index)
      .filter((value) => value.toLowerCase().includes(term))
      .slice(0, 5);
  }, [query, recents]);

  const suggestionsVisible =
    suggestOpen && query.trim().length >= 2 && query.trim() !== submitted && suggestions.length > 0;

  const filtersActive =
    Boolean(activeCollection) ||
    attributes.length > 0 ||
    selectedObjects.length > 0 ||
    Boolean(excludeKeyword.trim());

  const clearFilters = () => {
    setActiveCollection(null);
    setAttributes([]);
    setSelectedObjects([]);
    setExcludeKeyword('');
  };

  const toggleAttribute = (id: string) => {
    setAttributes((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  };

  const toggleObject = (obj: string) => {
    setSelectedObjects((current) =>
      current.includes(obj) ? current.filter((value) => value !== obj) : [...current, obj]
    );
  };

  const toggleSelect = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  };

  const handleBatchExportZip = () => {
    if (!selected.length) return;
    const selectedImages = images.filter((img) => selected.includes(img.id));
    const groupName = `Search-${submitted.slice(0, 20) || 'selection'}`;

    addExport({
      id: `export-${slugify(groupName)}-${Date.now()}`,
      name: `${groupName} (Search Export)`,
      format: 'zip',
      scope: `Search Selection · “${submitted}” (${selected.length} images)`,
      imageIds: selected,
      count: selected.length,
      createdAt: Date.now(),
      createdLabel: 'Just now',
      status: 'completed',
      progress: 100,
      includeMetadata: true,
    });

    toast({
      title: 'Batch exported as ZIP',
      description: `${selected.length} search results queued in Exports tab.`,
      tone: 'success',
    });
  };

  const handleSaveSmartGroup = () => {
    if (!submitted.trim()) return;
    addGroup({
      id: `group-${slugify(submitted)}-${Date.now()}`,
      name: `Search: ${submitted}`,
      keyword: submitted,
      description: `Images matching search query “${submitted}”.`,
      collection: activeCollection ?? 'any',
      createdAt: Date.now(),
    });
    toast({
      title: 'Saved as Smart Group',
      description: `“${submitted}” is now accessible from Smart Groups.`,
      tone: 'success',
    });
  };

  const previewIndex = preview ? visibleHits.findIndex((hit) => hit.image.id === preview.image.id) : -1;
  const previewHit = previewIndex >= 0 ? visibleHits[previewIndex] : preview;
  const showInitial = !loading && !error && hits === null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Visual intelligence"
        title="AI visual search"
        description="Search your image collection with natural-language descriptions, multi-object conditions, colors and reference previews."
      >
        <button
          type="button"
          onClick={() => setShowReferenceModal(true)}
          className="vf-btn vf-btn-secondary"
        >
          <UploadCloud size={14} />
          Reference image
        </button>
        <DemoMenu
          options={[
            {
              label: 'Simulate failed search',
              description: 'Next query will display the error state with retry.',
              active: forceError,
              onSelect: () => setForceError((current) => !current),
            },
            {
              label: 'Show empty search result',
              description: 'Queries a fantasy creature with no matches.',
              onSelect: () => {
                setForceError(false);
                runSearch('A purple elephant riding a skateboard on Mars.');
              },
            },
            {
              label: 'Reset search interface',
              description: 'Clear results and restore initial state.',
              onSelect: () => {
                requestRef.current += 1;
                setForceError(false);
                setLoading(false);
                setError(null);
                setHits(null);
                setSubmitted('');
                setQuery('');
                setSelected([]);
                clearFilters();
              },
            },
          ]}
        />
      </PageHeader>

      {/* Main Search Panel */}
      <section
        className="vf-rise relative rounded-2xl border border-dash-line bg-dash-surface p-4 shadow-[var(--vf-shadow-panel)] sm:p-6"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setSuggestOpen(false);
        }}
      >
        <div className="relative">
          <SearchField
            value={query}
            onChange={(value) => {
              setQuery(value);
              setSuggestOpen(true);
            }}
            onSubmit={() => runSearch(query)}
            size="lg"
            placeholder="e.g. A golden retriever playing in a park, or find a person near a vehicle…"
          />

          {/* Autocomplete suggestions */}
          {suggestionsVisible ? (
            <div className="vf-pop absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-dash-line bg-dash-raised p-1.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7)]">
              <p className="px-2.5 pb-1 pt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-dash-faint">
                Suggestions
              </p>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => runSearch(suggestion)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] text-dash-body transition-colors hover:bg-dash-soft"
                >
                  <Search size={12} className="shrink-0 text-dash-faint" />
                  <span className="min-w-0 flex-1 truncate">{suggestion}</span>
                  <ArrowRight size={12} className="shrink-0 text-dash-faint" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Quick Example Queries */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-dash-faint">
            <Sparkles size={11} />
            Try
          </span>
          {SEARCH_EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => runSearch(example)}
              className="vf-chip text-[11.5px]"
            >
              {example.replace(/\.$/, '')}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-700 hover:text-brand-800"
          >
            <SlidersHorizontal size={12} />
            {showAdvanced ? 'Hide advanced filters' : 'Advanced filters (Objects & AND/OR)'}
          </button>
        </div>

        {/* Advanced Filter Drawer */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-3.5 overflow-hidden border-t border-dash-line pt-3.5"
            >
              {/* Object Selection */}
              <div>
                <label className="text-[10.5px] font-semibold uppercase tracking-wider text-dash-faint">
                  Detect specific objects
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {COMMON_OBJECTS.map((obj) => {
                    const active = selectedObjects.includes(obj);
                    return (
                      <button
                        key={obj}
                        type="button"
                        onClick={() => toggleObject(obj)}
                        className={cn(
                          'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all',
                          active
                            ? 'border-brand-300 bg-brand-50 text-brand-700 ring-1 ring-brand-200'
                            : 'border-dash-line bg-dash-soft/50 text-dash-muted hover:text-dash-body'
                        )}
                      >
                        {obj}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Logic Mode AND / OR */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-dash-faint">
                    Condition logic:
                  </span>
                  <div className="inline-flex rounded-lg border border-dash-line bg-dash-soft/50 p-0.5">
                    <button
                      type="button"
                      onClick={() => setLogicMode('OR')}
                      className={cn(
                        'rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition-all',
                        logicMode === 'OR'
                          ? 'bg-dash-surface text-dash-ink shadow-xs'
                          : 'text-dash-faint hover:text-dash-body'
                      )}
                    >
                      OR (Match any)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogicMode('AND')}
                      className={cn(
                        'rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition-all',
                        logicMode === 'AND'
                          ? 'bg-dash-surface text-dash-ink shadow-xs'
                          : 'text-dash-faint hover:text-dash-body'
                      )}
                    >
                      AND (Match all)
                    </button>
                  </div>
                </div>

                {/* NOT Condition Exclusion */}
                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-dash-faint">
                    Exclude (NOT):
                  </span>
                  <input
                    type="text"
                    value={excludeKeyword}
                    onChange={(e) => setExcludeKeyword(e.target.value)}
                    placeholder="e.g. indoor, building"
                    className="h-7 w-36 rounded-lg border border-dash-line bg-dash-soft px-2 text-[11px] text-dash-ink outline-none focus:border-brand-300"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Refine Pills: Collection & Color Attributes */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-dash-line pt-3">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-dash-faint">
            <Filter size={11} />
            Refine
          </span>

          <button
            type="button"
            onClick={() => setActiveCollection(null)}
            className="vf-chip"
            data-active={!activeCollection}
          >
            All collections
          </button>
          {COLLECTIONS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCollection(activeCollection === c.id ? null : c.id)}
              className="vf-chip"
              data-active={activeCollection === c.id}
            >
              {c.name}
            </button>
          ))}

          <span className="hidden h-4 w-px bg-dash-line sm:block" />

          {SEARCH_ATTRIBUTES.map((attr) => (
            <button
              key={attr.id}
              type="button"
              onClick={() => toggleAttribute(attr.id)}
              className="vf-chip"
              data-active={attributes.includes(attr.id)}
            >
              {attr.label}
            </button>
          ))}
        </div>
      </section>

      {/* Initial Landing State */}
      {showInitial && (
        <section className="vf-rise rounded-2xl border border-dash-line bg-dash-surface p-6 sm:p-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
              <Sparkles size={20} />
            </span>
            <h2 className="mt-3.5 text-[17px] font-semibold text-dash-ink">
              Multi-object condition search
            </h2>
            <p className="mt-1 text-[12.5px] leading-6 text-dash-muted">
              Select one of the sample scenarios below to explore how VisualFind evaluates queries against visual tags, bounding highlights, and descriptive attributes.
            </p>
          </div>

          <div className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
            {SEARCH_EXAMPLES.map((example, index) => (
              <button
                key={example}
                type="button"
                onClick={() => runSearch(example)}
                className="group flex items-center gap-3.5 rounded-xl border border-dash-line bg-dash-soft/50 p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:bg-dash-surface hover:shadow-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-dash-surface text-[11px] font-semibold text-dash-muted ring-1 ring-dash-line">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 text-[12.5px] font-medium text-dash-body leading-snug">
                  {example}
                </span>
                <ArrowRight
                  size={14}
                  className="shrink-0 text-dash-faint transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600"
                />
              </button>
            ))}
          </div>

          <p className="mt-5 text-center text-[10.5px] text-dash-faint">
            Condition match percentages represent simulated tag coverage across sample images.
          </p>
        </section>
      )}

      {/* Loading state */}
      {loading && (
        <section className="vf-fade space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dash-line bg-dash-surface px-4 py-3">
            <div>
              <p className="flex items-center gap-2 text-[13px] font-medium text-dash-ink">
                <Spinner />
                Evaluating query against sample library…
              </p>
              <p className="mt-1 text-[11.5px] text-dash-muted">
                Parsing query tokens: “{submitted}” across {images.length} images.
              </p>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10.5px] font-medium text-brand-700">
              Condition matching
            </span>
          </div>
          <SkeletonGrid count={8} view={view} />
        </section>
      )}

      {/* Error state */}
      {error && !loading && (
        <section
          role="alert"
          className="vf-fade flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-dash-surface px-6 py-14 text-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={22} />
          </span>
          <h2 className="mt-4 text-[15px] font-semibold text-dash-ink">Search could not be completed</h2>
          <p className="mt-1.5 max-w-md text-[12.5px] leading-6 text-dash-muted">{error}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setForceError(false);
                runSearch(submitted || query, { ignoreDemoError: true });
              }}
              className="vf-btn vf-btn-primary"
            >
              <RotateCcw size={13} />
              Retry search
            </button>
            <button
              type="button"
              onClick={() => {
                setForceError(false);
                setError(null);
                setHits(null);
              }}
              className="vf-btn vf-btn-secondary"
            >
              Clear
            </button>
          </div>
        </section>
      )}

      {/* Results Section */}
      {hits !== null && !loading && !error && (
        <section className="vf-fade space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold text-dash-ink">
                {visibleHits.length} result{visibleHits.length === 1 ? '' : 's'} for{' '}
                <span className="font-medium text-brand-700">“{submitted}”</span>
              </p>
              <p className="mt-0.5 text-[11px] text-dash-muted">
                Predefined sample data · Condition match computed locally
                {filtersActive && hits.length !== visibleHits.length
                  ? ` · ${visibleHits.length} of ${hits.length} passed filters`
                  : ''}
                {selected.length ? ` · ${selected.length} selected` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveSmartGroup}
                className="vf-btn vf-btn-secondary h-8 px-2.5 text-[11.5px]"
                title="Save this search query as an auto-updating Smart Group"
              >
                <Wand2 size={13} />
                Save as smart group
              </button>

              {filtersActive && (
                <button type="button" onClick={clearFilters} className="vf-btn vf-btn-ghost h-8">
                  <X size={12} />
                  Clear filters
                </button>
              )}

              <SortMenu value={sort} onChange={setSort} options={SEARCH_SORT_OPTIONS} />
              <ViewToggle value={view} onChange={setView} />
            </div>
          </div>

          {/* Floating selection action bar */}
          {selected.length > 0 && (
            <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-dash-line bg-dash-raised/95 px-4 py-2.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] backdrop-blur-md">
              <span className="text-[12px] font-semibold text-dash-ink">
                {selected.length} image{selected.length === 1 ? '' : 's'} selected
              </span>
              <button
                type="button"
                onClick={handleBatchExportZip}
                className="vf-btn vf-btn-primary h-8 px-3 text-[11px]"
              >
                <Archive size={13} />
                Export as ZIP
              </button>
              <button
                type="button"
                onClick={() => setSelected([])}
                className="vf-btn vf-btn-ghost h-8 px-2 text-[11px] text-dash-faint hover:text-dash-body"
              >
                Deselect
              </button>
            </div>
          )}

          {visibleHits.length ? (
            <div
              className={cn(
                view === 'grid'
                  ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4'
                  : 'space-y-3'
              )}
            >
              {visibleHits.map((hit) => (
                <ImageCard
                  key={hit.image.id}
                  image={hit.image}
                  view={view}
                  similarity={hit.similarity}
                  matched={hit.matched}
                  selected={selected.includes(hit.image.id)}
                  onSelect={() => toggleSelect(hit.image.id)}
                  onOpen={() => setPreview(hit)}
                />
              ))}
            </div>
          ) : hits.length ? (
            <EmptyState
              icon={Filter}
              title="No images pass these filters"
              description="Your query did find results, but active object, color or collection filters exclude all of them. Clear filters to see results."
            >
              <button type="button" className="vf-btn vf-btn-primary" onClick={clearFilters}>
                Clear filters
              </button>
            </EmptyState>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No matching images"
              description={`None of the sample images matched “${submitted}”. Try describing objects, settings or colors in another phrasing.`}
            >
              <Link href="/dashboard/images" className="vf-btn vf-btn-secondary">
                Browse all images
              </Link>
            </EmptyState>
          )}
        </section>
      )}

      {/* Reference Image Modal (Illustrative Demo) */}
      <AnimatePresence>
        {showReferenceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReferenceModal(false)}
              className="fixed inset-0 bg-[#05060a]/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-dash-line bg-dash-surface p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-dash-line pb-3.5">
                <div className="flex items-center gap-2">
                  <UploadCloud size={16} className="text-brand-600" />
                  <h3 className="text-[14px] font-semibold text-dash-ink">
                    Reference Image Search (Preview)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReferenceModal(false)}
                  className="vf-icon-btn h-7 w-7 text-dash-faint"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-[11px] leading-5 text-amber-500">
                  <strong>Illustrative Preview:</strong> This demonstrates the intended reference-image workflow. Real AI vector embeddings and neural feature extraction are not connected yet.
                </div>

                <p className="text-[12px] text-dash-muted">
                  Select a sample image from the library as your visual reference to find visually related scenes:
                </p>

                <div className="grid grid-cols-4 gap-2">
                  {images.slice(0, 8).map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setReferenceImage(img)}
                      className={cn(
                        'relative aspect-square overflow-hidden rounded-xl border transition-all',
                        referenceImage?.id === img.id
                          ? 'border-brand-400 ring-2 ring-brand-400/50'
                          : 'border-dash-line hover:border-dash-body/40'
                      )}
                    >
                      <DashboardImage image={img} width={120} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>

                {referenceImage && (
                  <div className="rounded-xl border border-dash-line bg-dash-soft/50 p-3">
                    <p className="text-[11.5px] font-semibold text-dash-ink">
                      Selected: {referenceImage.filename}
                    </p>
                    <p className="mt-0.5 text-[11px] text-dash-faint">
                      Tags: {referenceImage.tags.join(', ')}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-end gap-2 border-t border-dash-line pt-3.5">
                <button
                  type="button"
                  onClick={() => setShowReferenceModal(false)}
                  className="vf-btn vf-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!referenceImage}
                  onClick={() => {
                    if (referenceImage) {
                      setShowReferenceModal(false);
                      runSearch(referenceImage.tags.slice(0, 2).join(' '));
                    }
                  }}
                  className="vf-btn vf-btn-primary"
                >
                  Find similar images
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      <ImagePreviewModal
        image={previewHit?.image ?? null}
        similarity={previewHit?.similarity}
        matched={previewHit?.matched}
        selected={previewHit ? selected.includes(previewHit.image.id) : false}
        onToggleSelect={previewHit ? () => toggleSelect(previewHit.image.id) : undefined}
        onClose={() => setPreview(null)}
        onPrev={previewIndex > 0 ? () => setPreview(visibleHits[previewIndex - 1]) : undefined}
        onNext={
          previewIndex >= 0 && previewIndex < visibleHits.length - 1
            ? () => setPreview(visibleHits[previewIndex + 1])
            : undefined
        }
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageFallback />}>
      <SearchPageInner />
    </Suspense>
  );
}
