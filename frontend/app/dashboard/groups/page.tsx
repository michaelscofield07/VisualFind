'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Archive,
  ArrowRight,
  Boxes,
  Check,
  Download,
  FolderOpen,
  Image as Images,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import {
  ConfirmDialog,
  Dialog,
  EmptyState,
  PageHeader,
  StatCard,
  cn,
} from '@/components/dashboard/ui';
import {
  COLLECTIONS,
  GROUPING_PRESETS,
  groupMatches,
  runAttributeGrouping,
  slugify,
  type AttributeGroupResult,
  type CollectionId,
  type DashImage,
  type GroupCriterion,
  type GroupingMode,
  type SmartGroup,
} from '@/lib/dashboard';

type FormState = {
  name: string;
  description: string;
  keyword: string;
  collection: CollectionId | 'any';
};

const EMPTY_FORM: FormState = {
  name: '',
  description: '',
  keyword: '',
  collection: 'any',
};

export default function SmartGroupsPage() {
  const { images, groups, addGroup, updateGroup, removeGroup, addExport, toast } = useDashboard();

  const [activeTab, setActiveTab] = useState<'attribute-grouping' | 'saved-rules'>('attribute-grouping');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('sports');
  const [groupingMode, setGroupingMode] = useState<GroupingMode>('overlapping');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SmartGroup | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SmartGroup | null>(null);
  const [preview, setPreview] = useState<DashImage | null>(null);

  // Active criteria for attribute grouping
  const activePreset = useMemo(() => {
    return GROUPING_PRESETS.find((p) => p.id === selectedPresetId) ?? GROUPING_PRESETS[0];
  }, [selectedPresetId]);

  // Compute live grouping results
  const groupingAnalysis = useMemo(() => {
    return runAttributeGrouping(images, activePreset.criteria, groupingMode);
  }, [images, activePreset, groupingMode]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setDialogOpen(true);
  };

  const openEdit = (group: SmartGroup) => {
    setEditing(group);
    setForm({
      name: group.name,
      description: group.description,
      keyword: group.keyword,
      collection: group.collection,
    });
    setError(null);
    setDialogOpen(true);
  };

  const save = () => {
    const name = form.name.trim();
    const keyword = form.keyword.trim();
    if (!name) {
      setError('Give the group a name.');
      return;
    }
    if (!keyword) {
      setError('Add at least one keyword for the rule to match.');
      return;
    }
    if (editing) {
      updateGroup(editing.id, {
        name,
        keyword,
        description: form.description.trim() || `Images matching “${keyword}”.`,
        collection: form.collection,
      });
      toast({ title: 'Smart group updated', description: name, tone: 'success' });
    } else {
      addGroup({
        id: `group-${slugify(name)}-${Date.now()}`,
        name,
        keyword,
        description: form.description.trim() || `Images matching “${keyword}”.`,
        collection: form.collection,
        createdAt: Date.now(),
      });
      toast({ title: 'Smart group created', description: name, tone: 'success' });
    }
    setDialogOpen(false);
  };

  const handleDownloadGroupZip = (groupName: string, groupImages: DashImage[]) => {
    if (!groupImages.length) {
      toast({ title: 'No images in this group to export', tone: 'info' });
      return;
    }

    // Add to export queue
    addExport({
      id: `export-${slugify(groupName)}-${Date.now()}`,
      name: `${groupName} (Attribute ZIP)`,
      format: 'zip',
      scope: `Smart Group · ${groupName} (${groupingMode} mode)`,
      imageIds: groupImages.map((img) => img.id),
      count: groupImages.length,
      createdAt: Date.now(),
      createdLabel: 'Just now',
      status: 'completed',
      progress: 100,
      includeMetadata: true,
    });

    // Generate downloadable manifest
    const manifestContent = JSON.stringify(
      {
        archiveName: `${slugify(groupName)}.zip`,
        packageType: 'Automated Attribute Group ZIP Archive',
        groupingMode,
        groupName,
        totalImages: groupImages.length,
        exportedAt: new Date().toISOString(),
        disclaimer: 'Frontend prototype archive representation. Image binaries are indexed locally.',
        files: groupImages.map((img) => ({
          filename: img.filename,
          collection: img.collection,
          dimensions: `${img.width}x${img.height}`,
          tags: img.tags,
        })),
      },
      null,
      2
    );

    const blob = new Blob([manifestContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${slugify(groupName)}-archive.zip.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    toast({
      title: 'Automated ZIP package downloaded',
      description: `“${groupName}” package with ${groupImages.length} images created in Exports queue.`,
      tone: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Organization hub"
        title="Smart groups & ZIP export"
        description="Organize your image collection automatically using visual attributes. Switch between Overlapping and Exclusive grouping modes and download each group as an independent ZIP package."
      >
        <button type="button" onClick={openCreate} className="vf-btn vf-btn-secondary">
          <Plus size={14} />
          New rule
        </button>
        <Link href="/dashboard/exports" className="vf-btn vf-btn-primary">
          <Archive size={14} />
          View exports
        </Link>
      </PageHeader>

      {/* Tabs */}
      <div className="flex border-b border-dash-line">
        <button
          type="button"
          onClick={() => setActiveTab('attribute-grouping')}
          className={cn(
            'relative pb-3 pt-1 text-[13px] font-semibold transition-colors px-4',
            activeTab === 'attribute-grouping'
              ? 'text-dash-ink'
              : 'text-dash-muted hover:text-dash-body'
          )}
        >
          <span className="flex items-center gap-2">
            <Sparkles size={14} className={activeTab === 'attribute-grouping' ? 'text-brand-600' : ''} />
            Attribute-based grouping & ZIP export
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
              New
            </span>
          </span>
          {activeTab === 'attribute-grouping' && (
            <motion.div
              layoutId="group-tab"
              className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-600"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('saved-rules')}
          className={cn(
            'relative pb-3 pt-1 text-[13px] font-semibold transition-colors px-4',
            activeTab === 'saved-rules'
              ? 'text-dash-ink'
              : 'text-dash-muted hover:text-dash-body'
          )}
        >
          <span className="flex items-center gap-2">
            <Wand2 size={14} className={activeTab === 'saved-rules' ? 'text-brand-600' : ''} />
            Saved smart rules ({groups.length})
          </span>
          {activeTab === 'saved-rules' && (
            <motion.div
              layoutId="group-tab"
              className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-600"
            />
          )}
        </button>
      </div>

      {activeTab === 'attribute-grouping' ? (
        <div className="space-y-6">
          {/* Controls Bar: Preset & Mode Selector */}
          <div className="rounded-2xl border border-dash-line bg-dash-surface p-5 shadow-[var(--vf-shadow-panel)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Presets */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-dash-faint">
                  Grouping criteria preset
                </label>
                <div className="flex flex-wrap gap-2">
                  {GROUPING_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
                      className={cn(
                        'rounded-xl border px-3 py-2 text-[12px] font-medium transition-all',
                        selectedPresetId === preset.id
                          ? 'border-brand-300 bg-brand-50 text-dash-ink shadow-xs ring-1 ring-brand-200/50'
                          : 'border-dash-line bg-dash-soft/60 text-dash-muted hover:border-dash-body/30 hover:text-dash-body'
                      )}
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grouping Mode Toggle */}
              <div className="space-y-1.5 lg:text-right">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-dash-faint">
                  Grouping mode
                </label>
                <div className="inline-flex rounded-xl border border-dash-line bg-dash-soft/60 p-1">
                  <button
                    type="button"
                    onClick={() => setGroupingMode('overlapping')}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-[11.5px] font-medium transition-all',
                      groupingMode === 'overlapping'
                        ? 'bg-dash-surface text-dash-ink shadow-sm'
                        : 'text-dash-muted hover:text-dash-body'
                    )}
                  >
                    Overlapping Groups
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroupingMode('exclusive')}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-[11.5px] font-medium transition-all',
                      groupingMode === 'exclusive'
                        ? 'bg-dash-surface text-dash-ink shadow-sm'
                        : 'text-dash-muted hover:text-dash-body'
                    )}
                  >
                    Exclusive (Best-fit)
                  </button>
                </div>
              </div>
            </div>

            {/* Mode Explanatory Notice */}
            <div className="mt-4 flex items-center justify-between border-t border-dash-line pt-3.5 text-[11px] text-dash-muted">
              <p>
                {groupingMode === 'overlapping' ? (
                  <>
                    <strong className="text-dash-body">Overlapping mode:</strong> Images containing multiple target attributes appear in each matching group.
                  </>
                ) : (
                  <>
                    <strong className="text-dash-body">Exclusive mode:</strong> Each image is strictly assigned to the single group with the strongest condition match.
                  </>
                )}
              </p>
              <span className="text-dash-faint">
                {images.length} images evaluated locally
              </span>
            </div>
          </div>

          {/* Grouping Stats Row */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {groupingAnalysis.groups.map((group) => (
              <StatCard
                key={group.id}
                icon={Wand2}
                label={group.name}
                value={group.count}
                note={`${group.percentage}% of collection`}
                badge={`${group.keywords.slice(0, 2).join(', ')}`}
                tone="sky"
              />
            ))}
            {typeof groupingAnalysis.bothCount === 'number' && groupingMode === 'overlapping' ? (
              <StatCard
                icon={Layers}
                label="Both conditions"
                value={groupingAnalysis.bothCount}
                note="overlap between groups"
                badge="Multi-match"
                tone="violet"
              />
            ) : null}
            <StatCard
              icon={Boxes}
              label="Unassigned"
              value={groupingAnalysis.unassignedCount}
              note="images without match"
              badge="Remaining"
              tone="amber"
            />
          </div>

          {/* Group Cards Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {groupingAnalysis.groups.map((group) => (
              <div
                key={group.id}
                className="overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[var(--vf-shadow-panel)] transition-all hover:border-brand-300/60"
              >
                <div className="flex items-start justify-between border-b border-dash-line p-4 sm:p-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <Wand2 size={14} />
                      </span>
                      <h3 className="text-[14.5px] font-semibold text-dash-ink">{group.name}</h3>
                    </div>
                    <p className="mt-1 text-[11.5px] text-dash-muted">
                      Keywords: {group.keywords.map((k) => `“${k}”`).join(', ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full border border-dash-line bg-dash-soft px-2.5 py-1 text-[11px] font-semibold text-dash-body">
                      {group.count} images
                    </span>
                  </div>
                </div>

                {/* Thumbnail Grid Preview */}
                <div className="p-4 sm:p-5">
                  {group.images.length > 0 ? (
                    <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                      {group.images.slice(0, 10).map((image) => (
                        <button
                          key={image.id}
                          type="button"
                          onClick={() => setPreview(image)}
                          aria-label={`Preview ${image.filename}`}
                          className="group relative aspect-square overflow-hidden rounded-xl border border-dash-line bg-dash-soft transition-transform hover:-translate-y-0.5 hover:shadow-sm"
                        >
                          <DashboardImage image={image} width={160} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="py-8 text-center text-[12px] text-dash-faint">
                      No images in the sample library match this criterion.
                    </p>
                  )}
                  {group.images.length > 10 ? (
                    <p className="mt-2 text-[10.5px] text-dash-faint">
                      +{group.images.length - 10} more images in this group
                    </p>
                  ) : null}
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between border-t border-dash-line bg-dash-soft/30 px-4 py-3 sm:px-5">
                  <Link
                    href={`/dashboard/images?q=${encodeURIComponent(group.keywords[0])}`}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-brand-700 hover:text-brand-800"
                  >
                    <Images size={13} />
                    View in library
                    <ArrowRight size={13} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDownloadGroupZip(group.name, group.images)}
                    disabled={!group.images.length}
                    className="vf-btn vf-btn-primary h-8 px-3 text-[11px]"
                  >
                    <Download size={13} />
                    Download group as ZIP
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Unassigned / Remainder Section */}
          {groupingAnalysis.unassignedImages.length > 0 && (
            <div className="rounded-2xl border border-dash-line bg-dash-surface p-5 shadow-[var(--vf-shadow-panel)]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[13.5px] font-semibold text-dash-ink">
                    Unassigned images ({groupingAnalysis.unassignedCount})
                  </h3>
                  <p className="mt-0.5 text-[11.5px] text-dash-muted">
                    Images in the sample library that did not match any of the active criteria.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadGroupZip('Unassigned Images', groupingAnalysis.unassignedImages)}
                  className="vf-btn vf-btn-secondary h-8 px-3 text-[11px]"
                >
                  <Download size={13} />
                  Download unassigned as ZIP
                </button>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-8">
                {groupingAnalysis.unassignedImages.slice(0, 8).map((image) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setPreview(image)}
                    aria-label={`Preview ${image.filename}`}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-dash-line bg-dash-soft transition-transform hover:-translate-y-0.5"
                  >
                    <DashboardImage image={image} width={160} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Saved Smart Rules Tab */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dash-line bg-dash-surface px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-dash-faint">
              <Sparkles size={11} />
              Saved rules
            </span>
            <p className="text-[11px] text-dash-muted">
              {groups.length} rules · evaluated dynamically · matched against filenames, tags and descriptions.
            </p>
            <span className="ml-auto rounded-full border border-dash-line px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-dash-faint">
              Local only
            </span>
          </div>

          {groups.length ? (
            <div className="vf-stagger grid gap-4 lg:grid-cols-2">
              {groups.map((group) => {
                const matches = groupMatches(images, group);
                const previews = matches.slice(0, 4);
                const collectionName =
                  group.collection === 'any'
                    ? 'Any collection'
                    : COLLECTIONS.find((collection) => collection.id === group.collection)?.name ??
                      group.collection;
                return (
                  <article
                    key={group.id}
                    className="group relative overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[var(--vf-shadow-panel)] transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300/50 hover:shadow-[var(--vf-shadow-lift)]"
                  >
                    <div className="flex items-start gap-3 p-4 sm:p-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
                        <Wand2 size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="truncate text-[14px] font-semibold text-dash-ink">{group.name}</h2>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(group)}
                              aria-label={`Edit ${group.name}`}
                              className="vf-icon-btn h-7 w-7 border-transparent bg-transparent"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(group)}
                              aria-label={`Delete ${group.name}`}
                              className="vf-icon-btn h-7 w-7 border-transparent bg-transparent hover:border-rose-500/30 hover:text-rose-400"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-5 text-dash-muted">
                          {group.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full border border-brand-200/60 bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
                            <Sparkles size={9} />
                            “{group.keyword}”
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-dash-line bg-dash-soft px-2 py-0.5 text-[10px] text-dash-muted">
                            <FolderOpen size={9} />
                            {collectionName}
                          </span>
                          <span className="rounded-full border border-dash-line px-2 py-0.5 text-[10px] text-dash-faint">
                            {matches.length} image{matches.length === 1 ? '' : 's'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-dash-line bg-dash-soft/30 px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-1.5">
                        {previews.length ? (
                          previews.map((image) => (
                            <button
                              key={image.id}
                              type="button"
                              onClick={() => setPreview(image)}
                              aria-label={`Preview ${image.filename}`}
                              className="relative h-10 w-12 overflow-hidden rounded-md border border-dash-line bg-dash-soft transition-transform duration-200 hover:-translate-y-0.5"
                            >
                              <DashboardImage image={image} width={200} sizes="48px" />
                            </button>
                          ))
                        ) : (
                          <span className="text-[10.5px] text-dash-faint">No matching images yet</span>
                        )}
                        {matches.length > 4 ? (
                          <span className="ml-1 text-[10px] text-dash-faint">+{matches.length - 4}</span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownloadGroupZip(group.name, matches)}
                          disabled={!matches.length}
                          className="vf-btn vf-btn-secondary h-8 px-2.5 text-[11px]"
                        >
                          <Download size={12} />
                          ZIP
                        </button>
                        <Link
                          href={`/dashboard/images?q=${encodeURIComponent(group.keyword)}${
                            group.collection === 'any' ? '' : `&collection=${group.collection}`
                          }`}
                          className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-brand-700 transition-colors hover:text-brand-800"
                        >
                          Open in library
                          <ArrowRight size={12} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Wand2}
              title="No smart groups yet"
              description="Create a rule with a keyword and optional collection. VisualFind keeps the group up to date as your library changes."
            >
              <button type="button" onClick={openCreate} className="vf-btn vf-btn-primary">
                <Plus size={13} />
                Create your first group
              </button>
            </EmptyState>
          )}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editing ? 'Edit smart group' : 'Create smart group'}
        description="Smart groups automatically pull together any images that match your keywords."
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="vf-btn vf-btn-secondary"
            >
              Cancel
            </button>
            <button type="button" onClick={save} className="vf-btn vf-btn-primary">
              <Check size={13} />
              {editing ? 'Save changes' : 'Create group'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {error ? (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-400">
              {error}
            </p>
          ) : null}
          <div>
            <label className="text-[11.5px] font-medium text-dash-body">Group name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Red apparel"
              className="mt-1 h-9 w-full rounded-lg border border-dash-line bg-dash-soft px-3 text-[12.5px] text-dash-ink outline-none focus:border-brand-300"
            />
          </div>
          <div>
            <label className="text-[11.5px] font-medium text-dash-body">Matching keyword(s)</label>
            <input
              type="text"
              value={form.keyword}
              onChange={(e) => setForm({ ...form, keyword: e.target.value })}
              placeholder="e.g. red, shirt, hoodie"
              className="mt-1 h-9 w-full rounded-lg border border-dash-line bg-dash-soft px-3 text-[12.5px] text-dash-ink outline-none focus:border-brand-300"
            />
            <p className="mt-1 text-[10.5px] text-dash-faint">Separate multiple keywords with commas.</p>
          </div>
          <div>
            <label className="text-[11.5px] font-medium text-dash-body">Description (optional)</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short description of this group…"
              className="mt-1 w-full rounded-lg border border-dash-line bg-dash-soft p-3 text-[12.5px] text-dash-ink outline-none focus:border-brand-300"
            />
          </div>
          <div>
            <label className="text-[11.5px] font-medium text-dash-body">Collection scope</label>
            <select
              value={form.collection}
              onChange={(e) => setForm({ ...form, collection: e.target.value as CollectionId | 'any' })}
              className="mt-1 h-9 w-full rounded-lg border border-dash-line bg-dash-soft px-2.5 text-[12.5px] text-dash-ink outline-none focus:border-brand-300"
            >
              <option value="any">Any collection</option>
              {COLLECTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            removeGroup(deleteTarget.id);
            toast({ title: 'Smart group removed', description: deleteTarget.name, tone: 'info' });
            setDeleteTarget(null);
          }
        }}
        title="Delete smart group"
        description={`Are you sure you want to delete “${deleteTarget?.name}”? No images will be deleted from your library.`}
        confirmLabel="Delete group"
        tone="danger"
      />

      {/* Image Preview Modal */}
      <ImagePreviewModal image={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
