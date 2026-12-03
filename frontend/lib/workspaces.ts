import { VISUAL_IMAGES, unsplash } from './images';
import {
  type DashImage,
  type SmartGroup,
  type Cluster,
  DASHBOARD_SEED,
  SMART_GROUP_SEED,
  CLUSTER_SEED,
} from './dashboard';

export type WorkspaceFolder = {
  id: string;
  name: string;
  createdAt: number;
};

export type PipelineStep = {
  id: string;
  type: 'filter-color' | 'filter-object' | 'filter-quality' | 'filter-duplicates' | 'group-attributes';
  name: string;
  description: string;
  params: Record<string, any>;
};

export type CustomPipeline = {
  id: string;
  name: string;
  prompt: string;
  createdAt: number;
  steps: PipelineStep[];
  lastRunAt?: number;
  lastResultCount?: number;
};

export type WorkspaceExport = {
  id: string;
  filename: string; // e.g. sports_photos_blur_filter.zip
  source: string;
  imageCount: number;
  format: 'zip';
  status: 'completed' | 'processing';
  createdAt: number;
};

export type Workspace = {
  id: string;
  name: string;
  description: string;
  coverImage: string;
  collageImages: string[];
  createdAt: number;
  updatedAt: number;
  lastAccessedAt: number;
  status: 'ready' | 'indexing' | 'optimizing';
  folders: WorkspaceFolder[];
  images: DashImage[];
  groups: SmartGroup[];
  clusters: Cluster[];
  pipelines: CustomPipeline[];
  exports: WorkspaceExport[];
};

export type FeatureCard = {
  id: string;
  title: string;
  description: string;
  category: 'Search' | 'Grouping & Discovery' | 'Image Management' | 'Automation';
  subpath: string;
  iconName: string;
  badge?: string;
  photoId: string;
};

export const ORGANIZE_FEATURES: FeatureCard[] = [
  {
    id: 'natural-language-search',
    title: 'Natural-Language Search',
    description: "Find the exact images you're looking for using ordinary language.",
    category: 'Search',
    subpath: 'search',
    iconName: 'Sparkles',
    badge: 'NEW',
    photoId: 'photo-1507525428034-b723cf961d3e', // ocean sunset
  },
  {
    id: 'multi-object-search',
    title: 'Multi-Object Search',
    description: 'Discover images containing multiple objects together.',
    category: 'Search',
    subpath: 'multi-object',
    iconName: 'Layers',
    badge: 'NEW',
    photoId: 'photo-1499750310107-5fef28a66643', // desk laptop mug
  },
  {
    id: 'attribute-search',
    title: 'Attribute Search',
    description: 'Find objects using colours and visual attributes.',
    category: 'Search',
    subpath: 'attribute-search',
    iconName: 'Palette',
    photoId: 'photo-1521572267360-ee0c2909d518', // red shirt fashion
  },
  {
    id: 'conditional-search',
    title: 'Conditional Search',
    description: 'Combine image conditions using AND, OR and NOT.',
    category: 'Search',
    subpath: 'conditional-search',
    iconName: 'SlidersHorizontal',
    badge: 'NEW',
    photoId: 'photo-1486406146926-c627a92ad1ab', // car near building
  },
  {
    id: 'spatial-search',
    title: 'Spatial Search',
    description: 'Find images based on relationships between objects.',
    category: 'Search',
    subpath: 'spatial-search',
    iconName: 'Maximize2',
    photoId: 'photo-1517649763962-0c623266ddc0', // sports cyclist in park
  },
  {
    id: 'reference-image-search',
    title: 'Reference Image Search',
    description: 'Upload an image and discover visually similar images.',
    category: 'Search',
    subpath: 'reference-search',
    iconName: 'ScanSearch',
    badge: 'NEW',
    photoId: 'photo-1516035069371-29a1b244cc32', // camera gear
  },
  {
    id: 'smart-grouping',
    title: 'Smart Grouping',
    description: 'Organize images into custom groups using visual conditions.',
    category: 'Grouping & Discovery',
    subpath: 'grouping',
    iconName: 'Wand2',
    badge: 'NEW',
    photoId: 'photo-1553062407-98eeb64c6a62', // backpack & gear
  },
  {
    id: 'visual-clustering',
    title: 'Visual Clustering',
    description: 'Automatically discover groups of visually similar images.',
    category: 'Grouping & Discovery',
    subpath: 'clusters',
    iconName: 'Boxes',
    photoId: 'photo-1593642702821-c8da6771f0c6', // workspaces
  },
  {
    id: 'duplicate-detection',
    title: 'Duplicate Detection',
    description: 'Find exact and near-duplicate images.',
    category: 'Image Management',
    subpath: 'duplicates',
    iconName: 'Copy',
    photoId: 'photo-1526170375885-4d8ecf77b99f', // camera angle duplicates
  },
  {
    id: 'metadata-organization',
    title: 'Metadata Organization',
    description: 'Organize images by size, format, date and metadata.',
    category: 'Image Management',
    subpath: 'metadata',
    iconName: 'FileText',
    photoId: 'photo-1505740420928-5e560c06d30e', // headphones
  },
  {
    id: 'image-quality',
    title: 'Image Quality Detection',
    description: 'Identify potentially blurry, dark and low-resolution images.',
    category: 'Image Management',
    subpath: 'quality',
    iconName: 'ShieldAlert',
    photoId: 'photo-1508214751196-bcfd4ca60f91', // dark / contrast portrait
  },
  {
    id: 'custom-pipeline',
    title: 'Custom Pipeline',
    description: 'Create your own multi-step image processing workflow using a simple prompt.',
    category: 'Automation',
    subpath: 'pipeline',
    iconName: 'Workflow',
    badge: 'POPULAR',
    photoId: 'photo-1517336714731-489689fd1ca8', // laptop code workspace
  },
];

const NOW = Date.now();
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: 'workspace-packshots',
    name: 'Product Packshots & Retail Hardware',
    description: 'E-commerce studio references, apparel catalog and consumer electronics packshots.',
    coverImage: 'photo-1553062407-98eeb64c6a62',
    collageImages: [
      'photo-1553062407-98eeb64c6a62',
      'photo-1523275335684-37898b6baf30',
      'photo-1505740420928-5e560c06d30e',
      'photo-1542291026-7eec264c27ff',
    ],
    createdAt: NOW - 5 * DAY,
    updatedAt: NOW - 2 * HOUR,
    lastAccessedAt: NOW - 10 * 60 * 1000,
    status: 'ready',
    folders: [
      { id: 'f-all', name: 'All Assets', createdAt: NOW - 5 * DAY },
      { id: 'f-packshots', name: 'Packshots', createdAt: NOW - 4 * DAY },
      { id: 'f-apparel', name: 'Apparel', createdAt: NOW - 3 * DAY },
      { id: 'f-approved', name: 'Approved Selection', createdAt: NOW - 1 * DAY },
    ],
    images: DASHBOARD_SEED.filter((img: DashImage) => img.collection === 'product' || img.collection === 'workspace'),
    groups: SMART_GROUP_SEED.filter((g) => g.collection === 'product' || g.collection === 'workspace' || g.collection === 'any'),
    clusters: CLUSTER_SEED.filter((c) => c.collection === 'product' || c.collection === 'workspace'),
    pipelines: [
      {
        id: 'pipe-packshot-clean',
        name: 'Exclude Blurry Packshots & Flag Dark',
        prompt: 'Filter out blurry photos and flag dark exposure in product packshots',
        createdAt: NOW - 2 * DAY,
        lastRunAt: NOW - 3 * HOUR,
        lastResultCount: 16,
        steps: [
          {
            id: 's1',
            type: 'filter-quality',
            name: 'Quality Gate: Blur Filter',
            description: 'Exclude images with blur confidence above 0.70',
            params: { filter: 'blurry', action: 'exclude' },
          },
          {
            id: 's2',
            type: 'filter-object',
            name: 'Object Detection',
            description: 'Require at least one identified product object',
            params: { minObjects: 1 },
          },
        ],
      },
    ],
    exports: [
      {
        id: 'exp-1',
        filename: 'packshots_blur_filtered.zip',
        source: 'Packshots Folder (Quality Pipeline)',
        imageCount: 16,
        format: 'zip',
        status: 'completed',
        createdAt: NOW - 3 * HOUR,
      },
    ],
  },
  {
    id: 'workspace-outdoors',
    name: 'Travel & Outdoor Photography Archive',
    description: 'High-res landscapes, coastlines, vehicle shots and travel photography.',
    coverImage: 'photo-1507525428034-b723cf961d3e',
    collageImages: [
      'photo-1507525428034-b723cf961d3e',
      'photo-1486406146926-c627a92ad1ab',
      'photo-1552053831-71594a27632d',
      'photo-1517649763962-0c623266ddc0',
    ],
    createdAt: NOW - 12 * DAY,
    updatedAt: NOW - 8 * HOUR,
    lastAccessedAt: NOW - 2 * HOUR,
    status: 'ready',
    folders: [
      { id: 'f-outdoors-all', name: 'All Images', createdAt: NOW - 12 * DAY },
      { id: 'f-scenic', name: 'Scenic Landscapes', createdAt: NOW - 8 * DAY },
      { id: 'f-vehicles', name: 'Vehicles & Streets', createdAt: NOW - 5 * DAY },
    ],
    images: DASHBOARD_SEED.filter((img: DashImage) => img.collection === 'outdoors'),
    groups: SMART_GROUP_SEED.filter((g) => g.collection === 'outdoors' || g.collection === 'any'),
    clusters: CLUSTER_SEED.filter((c) => c.collection === 'outdoors'),
    pipelines: [
      {
        id: 'pipe-travel-sunset',
        name: 'Group Golden Hour & Landscapes',
        prompt: 'Sort out golden sunset photos and group by coastal landscape',
        createdAt: NOW - 4 * DAY,
        lastRunAt: NOW - 1 * DAY,
        lastResultCount: 11,
        steps: [
          {
            id: 's1',
            type: 'filter-color',
            name: 'Warm & Golden Palette',
            description: 'Match golden, warm, and sunset tags',
            params: { keywords: ['golden', 'sunset', 'warm'] },
          },
        ],
      },
    ],
    exports: [
      {
        id: 'exp-2',
        filename: 'travel_photos_visual_search.zip',
        source: 'Scenic Landscapes',
        imageCount: 11,
        format: 'zip',
        status: 'completed',
        createdAt: NOW - 1 * DAY,
      },
    ],
  },
  {
    id: 'workspace-editorial',
    name: 'Editorial Portraits & Street Style',
    description: 'Natural portraits, creative teams, studio fashion and candid human photography.',
    coverImage: 'photo-1507003211169-0a1dd7228f2d',
    collageImages: [
      'photo-1507003211169-0a1dd7228f2d',
      'photo-1534528741775-53994a69daeb',
      'photo-1522071820081-009f0129c71c',
      'photo-1517841905240-472988babdf9',
    ],
    createdAt: NOW - 20 * DAY,
    updatedAt: NOW - 1 * DAY,
    lastAccessedAt: NOW - 1 * DAY,
    status: 'ready',
    folders: [
      { id: 'f-people-all', name: 'All Shoots', createdAt: NOW - 20 * DAY },
      { id: 'f-portraits', name: 'Portraits', createdAt: NOW - 15 * DAY },
      { id: 'f-teams', name: 'Team Collaborations', createdAt: NOW - 10 * DAY },
    ],
    images: DASHBOARD_SEED.filter((img: DashImage) => img.collection === 'people'),
    groups: SMART_GROUP_SEED.filter((g) => g.collection === 'people' || g.collection === 'any'),
    clusters: CLUSTER_SEED.filter((c) => c.collection === 'people'),
    pipelines: [],
    exports: [],
  },
];
