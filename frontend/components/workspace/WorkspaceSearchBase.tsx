'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Sparkles,
  Layers,
  Palette,
  SlidersHorizontal,
  Maximize2,
  ScanSearch,
  X,
  Archive,
  Download,
  Filter,
} from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { ImageCard } from '@/components/dashboard/ImageCard';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { slugify, type DashImage, type SearchHit } from '@/lib/dashboard';
import {
  createExport,
  exportDownloadUrl,
  imageFileUrl,
  JOB_STATUS_LABEL,
  pollExport,
  searchConditions,
  searchObjects,
  searchSpatial,
  searchText,
  type ApiImage,
  type ObjectCondition,
  type SpatialRelationType,
} from '@/lib/api';

type WorkspaceSearchProps = {
  workspaceId: string;
  searchType: 'natural' | 'multi-object' | 'attribute' | 'conditional' | 'spatial' | 'reference';
  title: string;
  description: string;
  defaultQuery?: string;
  exampleQueries?: string[];
};

export function WorkspaceSearchBase({
  workspaceId,
  searchType,
  title,
  description,
  defaultQuery = '',
  exampleQueries = [],
}: WorkspaceSearchProps) {
  const { activeWorkspace, workspaces, addWorkspaceExport } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === workspaceId) || workspaces[0];

  const [query, setQuery] = useState(defaultQuery);
  const [submittedQuery, setSubmittedQuery] = useState(defaultQuery);
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewHit, setPreviewHit] = useState<SearchHit | null>(null);

  // Advanced toggles
  const [conditionalLogic, setConditionalLogic] = useState<'AND' | 'OR'>('OR');
  const [excludeTerm, setExcludeTerm] = useState('');
  const [spatialRelation, setSpatialRelation] = useState<'near' | 'on' | 'inside'>('near');

  const images = currentWorkspace?.images ?? [];

  const toDashImage = (api: ApiImage): DashImage => {
    const existing = images.find((img) => img.id === api.id);
    if (existing) return existing;
    return {
      id: api.id,
      filename: api.filename,
      description: api.filename.replace(/\.[^/.]+$/, ''),
      tags: ['upload', 'workspace'],
      collection: 'product',
      width: api.width ?? 0,
      height: api.height ?? 0,
      addedAt: Date.parse(api.created_at) || Date.now(),
      addedLabel: JOB_STATUS_LABEL[api.status] ?? api.status,
      source: 'upload',
      src: imageFileUrl(api.id),
    };
  };

  const parseSpatialQuery = (raw: string): { object_a: string; relation: SpatialRelationType; object_b: string } | null => {
    const patterns: [RegExp, SpatialRelationType][] = [
      [/^(.+?)\s+(?:left_of|left\s+of)\s+(.+)$/i, 'left_of'],
      [/^(.+?)\s+(?:right_of|right\s+of)\s+(.+)$/i, 'right_of'],
      [/^(.+?)\s+(?:above|over|on)\s+(.+)$/i, 'above'],
      [/^(.+?)\s+(?:below|under)\s+(.+)$/i, 'below'],
      [/^(.+?)\s+(?:near|beside|next\s+to|in)\s+(.+)$/i, 'near'],
    ];
    for (const [regex, rel] of patterns) {
      const m = raw.match(regex);
      if (m) return { object_a: m[1].trim(), relation: rel, object_b: m[2].trim() };
    }
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      const fallbackRel: SpatialRelationType = spatialRelation === 'on' ? 'above' : 'near';
      return { object_a: parts[0], relation: fallbackRel, object_b: parts[parts.length - 1] };
    }
    return null;
  };

  const runSearch = async (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) {
      setHits(null);
      setSubmittedQuery('');
      return;
    }

    const wsId = currentWorkspace?.id || workspaceId;
    if (!wsId || wsId.startsWith('pending-')) return;

    setSubmittedQuery(trimmed);
    setLoading(true);

    try {
      let apiResults: ApiImage[] = [];

      if (searchType === 'multi-object') {
        const classes = trimmed
          .split(/\s*(?:,|\band\b|&)\s*/i)
          .map((s) => s.trim())
          .filter(Boolean);
        apiResults = await searchObjects(wsId, classes.length ? classes : [trimmed]);
      } else if (searchType === 'conditional') {
        const [posPart, negPart] = trimmed.split(/\bNOT\b/i);
        const hasOr = /\bOR\b/i.test(posPart);
        const hasAnd = /\bAND\b/i.test(posPart);
        const op: 'AND' | 'OR' = hasOr ? 'OR' : hasAnd ? 'AND' : conditionalLogic;
        const posClasses = posPart
          .split(/\s*(?:,|\bAND\b|\bOR\b)\s*/i)
          .map((s) => s.trim())
          .filter(Boolean);

        const conditions: ObjectCondition[] = [];
        if (posClasses.length) {
          conditions.push({ operator: op, class_names: posClasses });
        }

        const negClasses = [
          ...(negPart ? negPart.split(/\s*(?:,|\bAND\b|\bOR\b)\s*/i) : []),
          ...excludeTerm.split(','),
        ]
          .map((s) => s.trim())
          .filter(Boolean);

        if (negClasses.length) {
          conditions.push({ operator: 'NOT', class_names: negClasses });
        }

        apiResults = await searchConditions(wsId, conditions);
      } else if (searchType === 'spatial') {
        const parsed = parseSpatialQuery(trimmed);
        if (!parsed) {
          toast({
            title: 'Invalid spatial query',
            description: 'Use format like "person left of bus" or "tie below person".',
            tone: 'error',
          });
          setHits([]);
          return;
        }
        apiResults = await searchSpatial(wsId, parsed);
      } else {
        apiResults = await searchText(wsId, trimmed);
      }

      const mapped: SearchHit[] = apiResults.map((img, idx) => ({
        image: toDashImage(img),
        similarity: Math.max(50, 100 - idx * 5),
        matched: [],
      }));
      setHits(mapped);
    } catch (error) {
      toast({
        title: 'Search failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
      setHits([]);
    } finally {
      setLoading(false);
    }
  };

  const handleExportResultsZip = async () => {
    if (!hits || !hits.length || !currentWorkspace || currentWorkspace.id.startsWith('pending-')) return;
    const exportName = `${slugify(currentWorkspace.name)}_${searchType}_search.zip`;

    try {
      const created = await createExport(
        currentWorkspace.id,
        'search_results',
        hits.map((h) => h.image.id)
      );
      const job = await pollExport(created.id);
      if (job.status !== 'completed') {
        throw new Error(job.error_message || 'Export job failed');
      }

      addWorkspaceExport(currentWorkspace.id, {
        filename: exportName,
        source: `${title}: "${submittedQuery}"`,
        imageCount: hits.length,
        format: 'zip',
        status: 'completed',
      });

      const a = document.createElement('a');
      a.href = exportDownloadUrl(job.id);
      a.download = exportName;
      document.body.appendChild(a);
      a.click();
      a.remove();

      toast({
        title: 'Search results exported as ZIP',
        description: `Downloading ${exportName}.`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Export failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="border-b border-zinc-200/80 pb-4">
        <h1 className="text-[24px] font-bold tracking-tight text-zinc-900">{title}</h1>
        <p className="mt-1 text-[13px] text-zinc-500">{description}</p>
      </div>

      {/* Search Input Box */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs space-y-4">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runSearch(query)}
            placeholder="Type your search query…"
            className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-24 text-[13.5px] text-zinc-900 outline-none transition focus:border-zinc-900 focus:bg-white"
          />
          <button
            type="button"
            onClick={() => runSearch(query)}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-[12px] font-medium text-white shadow-xs hover:bg-zinc-800 transition"
          >
            Search
          </button>
        </div>

        {/* Specialized Search Controls */}
        {searchType === 'conditional' && (
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-zinc-100 text-[12px]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-zinc-600">Logic:</span>
              <div className="flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setConditionalLogic('OR')}
                  className={`px-2.5 py-0.5 rounded-md font-medium transition ${
                    conditionalLogic === 'OR' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'
                  }`}
                >
                  OR (Any match)
                </button>
                <button
                  type="button"
                  onClick={() => setConditionalLogic('AND')}
                  className={`px-2.5 py-0.5 rounded-md font-medium transition ${
                    conditionalLogic === 'AND' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'
                  }`}
                >
                  AND (All match)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-zinc-600">Exclude (NOT):</span>
              <input
                type="text"
                value={excludeTerm}
                onChange={(e) => setExcludeTerm(e.target.value)}
                placeholder="e.g. blurry, indoor"
                className="h-7 w-36 rounded-lg border border-zinc-200 bg-zinc-50 px-2 text-[11.5px] outline-none focus:border-zinc-800"
              />
            </div>
          </div>
        )}

        {searchType === 'spatial' && (
          <div className="flex items-center gap-3 pt-2 border-t border-zinc-100 text-[12px]">
            <span className="font-semibold text-zinc-600">Spatial Relationship:</span>
            <div className="flex gap-1.5">
              {(['near', 'on', 'inside'] as const).map((rel) => (
                <button
                  key={rel}
                  type="button"
                  onClick={() => setSpatialRelation(rel)}
                  className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition capitalize ${
                    spatialRelation === rel
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  {rel}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Example Queries */}
        {exampleQueries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-medium text-zinc-400 mr-1">Try:</span>
            {exampleQueries.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setQuery(ex);
                  runSearch(ex);
                }}
                className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 transition"
              >
                {ex}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Header & Export */}
      {hits !== null && !loading && (
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold text-zinc-900">
            {hits.length} result{hits.length === 1 ? '' : 's'} matching “{submittedQuery}”
          </p>
          <button
            type="button"
            disabled={hits.length === 0}
            onClick={handleExportResultsZip}
            className="flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-[11.5px] font-medium text-white shadow-xs hover:bg-zinc-800 disabled:opacity-40 transition"
          >
            <Download size={13} />
            Export Results as ZIP
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center">
          <div className="mx-auto h-5 w-5 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
          <p className="mt-2 text-[12.5px] font-medium text-zinc-600">
            Scanning workspace images for “{query}”…
          </p>
        </div>
      )}

      {/* Results Grid */}
      {hits !== null && !loading && (
        <>
          {hits.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {hits.map((hit) => (
                <ImageCard
                  key={hit.image.id}
                  image={hit.image}
                  similarity={hit.similarity}
                  matched={hit.matched}
                  selected={selectedIds.includes(hit.image.id)}
                  onSelect={() => {
                    setSelectedIds((prev) =>
                      prev.includes(hit.image.id) ? prev.filter((i) => i !== hit.image.id) : [...prev, hit.image.id]
                    );
                  }}
                  onOpen={() => setPreviewHit(hit)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center text-[13px] text-zinc-500">
              No images matched “{submittedQuery}” in this workspace.
            </div>
          )}
        </>
      )}

      <ImagePreviewModal
        image={previewHit?.image ?? null}
        similarity={previewHit?.similarity}
        matched={previewHit?.matched}
        onClose={() => setPreviewHit(null)}
      />
    </div>
  );
}
