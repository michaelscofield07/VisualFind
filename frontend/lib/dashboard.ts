import { unsplash, VISUAL_IMAGES } from './images';

export type CollectionId = 'product' | 'people' | 'outdoors' | 'workspace';

export type DashImage = {
  id: string;
  filename: string;
  description: string;
  tags: string[];
  collection: CollectionId;
  width: number;
  height: number;
  addedAt: number;
  addedLabel: string;
  source: 'library' | 'upload';
  /** Unsplash photo id for sample images. */
  photo?: string;
  /** Local object URL for files selected in the demo uploader. */
  src?: string;
};

export type Collection = {
  id: CollectionId;
  name: string;
  description: string;
  coverId: string;
};

export type RecentSearch = {
  id: string;
  query: string;
  when: string;
  results: number;
  at: number;
};

export type SearchHit = {
  image: DashImage;
  similarity: number;
  matched: string[];
};

export type SortKey = 'relevance' | 'recent' | 'oldest' | 'name';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'name', label: 'Name' },
];

export const SEARCH_SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  ...SORT_OPTIONS,
];

export const SEARCH_EXAMPLES = [
  'A person wearing a red shirt.',
  'A golden retriever playing in a park.',
  'A car parked near a building.',
  'A sunset over the ocean.',
];

export const COLLECTIONS: Collection[] = [
  {
    id: 'product',
    name: 'Products',
    description: 'Packshots, studio references and retail imagery',
    coverId: 'backpack',
  },
  {
    id: 'people',
    name: 'People',
    description: 'Portraits, teams and street style',
    coverId: 'team',
  },
  {
    id: 'outdoors',
    name: 'Outdoors',
    description: 'Travel, pets, vehicles and landscapes',
    coverId: 'car-parked',
  },
  {
    id: 'workspace',
    name: 'Workspace',
    description: 'Desks, devices and bright interiors',
    coverId: 'desk-setup',
  },
];

export const collectionById = (id: CollectionId) =>
  COLLECTIONS.find((collection) => collection.id === id) as Collection;

const WORKSPACE_IDS = [
  'laptop-desk',
  'desk-setup',
  'workspace',
  'laptop-plant',
  'phone',
  'coffee',
  'coffee-latte',
  'code',
  'circuit',
  'lab',
];

const PRODUCT_IDS = [
  'backpack',
  'watch',
  'headphones',
  'shoes',
  'sunglasses',
  'camera',
  'camera-2',
  'camera-3',
  'shirt',
  'chair',
  'smartwatch',
  'store',
  'warehouse',
  'warehouse-2',
  'fashion-2',
];

const PEOPLE_IDS = [
  'portrait-man',
  'portrait-woman',
  'portrait-woman-2',
  'portrait-man-2',
  'team',
  'team-2',
  'fashion',
];

const collectionFor = (id: string): CollectionId => {
  if (WORKSPACE_IDS.includes(id)) return 'workspace';
  if (PEOPLE_IDS.includes(id)) return 'people';
  if (PRODUCT_IDS.includes(id)) return 'product';
  return 'outdoors';
};

type ExtraSeed = {
  id: string;
  photo: string;
  filename: string;
  description: string;
  tags: string[];
  collection: CollectionId;
  width: number;
  height: number;
};

/** Verified Unsplash images added for the four headline search examples. */
const EXTRA_IMAGES: ExtraSeed[] = [
  {
    id: 'golden-retriever',
    photo: 'photo-1552053831-71594a27632d',
    filename: 'golden-retriever-park.jpg',
    description: 'A golden retriever holding a stick in a leafy park',
    tags: ['dog', 'golden retriever', 'park', 'grass', 'animal', 'outdoor'],
    collection: 'outdoors',
    width: 1600,
    height: 1067,
  },
  {
    id: 'golden-retriever-puppy',
    photo: 'photo-1507146426996-ef05306b995a',
    filename: 'golden-retriever-puppy.jpg',
    description: 'A golden retriever puppy with a red collar',
    tags: ['dog', 'golden retriever', 'puppy', 'animal', 'collar'],
    collection: 'outdoors',
    width: 1600,
    height: 1067,
  },
  {
    id: 'sunset-beach',
    photo: 'photo-1507525428034-b723cf961d3e',
    filename: 'sunset-over-ocean.jpg',
    description: 'A sunset over the ocean seen from a sandy beach',
    tags: ['sunset', 'ocean', 'beach', 'sun', 'water', 'sky', 'travel'],
    collection: 'outdoors',
    width: 1600,
    height: 1067,
  },
  {
    id: 'sunset-waves',
    photo: 'photo-1439405326854-014607f694d7',
    filename: 'pink-sunset-waves.jpg',
    description: 'A pink sunset over rolling ocean waves',
    tags: ['sunset', 'ocean', 'waves', 'water', 'dusk', 'sky'],
    collection: 'outdoors',
    width: 1600,
    height: 1067,
  },
  {
    id: 'ocean-aerial',
    photo: 'photo-1505118380757-91f5f5632de0',
    filename: 'ocean-waves-aerial.jpg',
    description: 'An aerial view of turquoise waves meeting a pale beach',
    tags: ['ocean', 'waves', 'beach', 'water', 'aerial', 'travel'],
    collection: 'outdoors',
    width: 1600,
    height: 1067,
  },
  {
    id: 'car-parked',
    photo: 'photo-1502877338535-766e1452684a',
    filename: 'blue-car-parked.jpg',
    description: 'A blue car parked on the street beside a building',
    tags: ['car', 'parked', 'building', 'street', 'vehicle', 'city'],
    collection: 'outdoors',
    width: 1600,
    height: 1067,
  },
  {
    id: 'car-by-wall',
    photo: 'photo-1549317661-bd32c8ce0db2',
    filename: 'car-near-stone-building.jpg',
    description: 'A small blue car parked in front of a stone building',
    tags: ['car', 'parked', 'building', 'wall', 'street', 'vehicle'],
    collection: 'outdoors',
    width: 1600,
    height: 1067,
  },
  {
    id: 'lounge-interior',
    photo: 'photo-1524758631624-e2822e304c36',
    filename: 'bright-lounge-interior.jpg',
    description: 'A bright lounge interior with chairs and a floor lamp',
    tags: ['interior', 'room', 'furniture', 'lamp', 'chair', 'workspace'],
    collection: 'workspace',
    width: 1600,
    height: 1067,
  },
];

const BASE_TIME = Date.parse('2026-11-22T16:00:00Z');
const STEP_MS = 5.4 * 60 * 60 * 1000;

const dateLabel = (time: number) =>
  new Date(time).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

const buildLibrary = (): DashImage[] => {
  const extras: Omit<DashImage, 'addedAt' | 'addedLabel'>[] = EXTRA_IMAGES.map((extra) => ({
    id: extra.id,
    filename: extra.filename,
    description: extra.description,
    tags: extra.tags,
    collection: extra.collection,
    width: extra.width,
    height: extra.height,
    source: 'library',
    photo: extra.photo,
  }));

  const samples: Omit<DashImage, 'addedAt' | 'addedLabel'>[] = VISUAL_IMAGES.map((image) => ({
    id: image.id,
    filename: `${image.id}.jpg`,
    description: image.alt,
    tags: image.tags,
    collection: collectionFor(image.id),
    width: image.width,
    height: image.height,
    source: 'library',
    photo: image.photo,
  }));

  return [...extras, ...samples].map((image, index) => {
    const addedAt = BASE_TIME - index * STEP_MS;
    return { ...image, addedAt, addedLabel: dateLabel(addedAt) };
  });
};

export const INITIAL_IMAGES: DashImage[] = buildLibrary();
export const DASHBOARD_SEED: DashImage[] = INITIAL_IMAGES;

export const dashImageSrc = (image: DashImage, width = 900) => {
  if (image.src) return image.src;
  if (image.photo) return unsplash(image.photo, width);
  return '';
};

export const imageById = (images: DashImage[], id: string) =>
  images.find((image) => image.id === id);

export const collectionCount = (images: DashImage[], id: CollectionId) =>
  images.filter((image) => image.collection === id).length;

export const sortDashImages = (images: DashImage[], sort: SortKey) => {
  const next = [...images];
  if (sort === 'name') {
    return next.sort((a, b) => a.filename.localeCompare(b.filename));
  }
  if (sort === 'oldest') {
    return next.sort((a, b) => a.addedAt - b.addedAt);
  }
  return next.sort((a, b) => b.addedAt - a.addedAt);
};

export const sortSearchHits = (hits: SearchHit[], sort: SortKey) => {
  if (sort === 'name') {
    return [...hits].sort((a, b) => a.image.filename.localeCompare(b.image.filename));
  }
  if (sort === 'oldest') {
    return [...hits].sort((a, b) => a.image.addedAt - b.image.addedAt);
  }
  if (sort === 'recent') {
    return [...hits].sort((a, b) => b.image.addedAt - a.image.addedAt);
  }
  return [...hits];
};

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'of',
  'in',
  'on',
  'at',
  'with',
  'near',
  'over',
  'under',
  'by',
  'to',
  'from',
  'is',
  'are',
  'was',
  'were',
  'be',
  'being',
  'been',
  'and',
  'or',
  'but',
  'for',
  'that',
  'this',
  'these',
  'those',
  'my',
  'your',
  'our',
  'their',
  'it',
  'its',
  'as',
  'into',
  'wearing',
  'playing',
  'sitting',
  'standing',
  'walking',
  'running',
  'looking',
  'holding',
  'using',
  'some',
  'any',
  'very',
  'while',
  'during',
]);

const RELATED: Record<string, string[]> = {
  person: ['people', 'portrait', 'human', 'man', 'woman', 'face', 'model'],
  people: ['person', 'portrait', 'team', 'crowd'],
  red: ['crimson', 'scarlet'],
  shirt: ['top', 'tshirt', 'clothing', 'wear'],
  dog: ['puppy', 'retriever', 'canine', 'animal'],
  puppy: ['dog', 'retriever'],
  golden: ['retriever', 'yellow', 'blonde'],
  retriever: ['golden', 'dog', 'puppy'],
  park: ['grass', 'field', 'outdoor', 'nature', 'garden'],
  car: ['vehicle', 'automobile', 'sedan', 'sports'],
  building: ['city', 'street', 'urban', 'architecture', 'entrance', 'wall'],
  sunset: ['sun', 'dusk', 'twilight', 'sky', 'orange'],
  ocean: ['sea', 'beach', 'water', 'wave', 'shore', 'coast'],
  beach: ['ocean', 'sea', 'sand', 'shore'],
  laptop: ['computer', 'macbook', 'notebook', 'desk'],
  coffee: ['cup', 'mug', 'latte', 'drink'],
  desk: ['table', 'workspace', 'office', 'laptop'],
  interior: ['room', 'furniture', 'lounge', 'indoor'],
  camera: ['dslr', 'lens', 'photography'],
  bicycle: ['bike', 'cycle'],
  store: ['shop', 'retail', 'clothing'],
  warehouse: ['storage', 'boxes', 'shelves'],
};

const normalise = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const stem = (word: string) => {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.length > 5 && word.endsWith('ing')) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith('ed')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
};

const tokenise = (query: string) =>
  Array.from(
    new Set(
      normalise(query)
        .split(' ')
        .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
        .map(stem),
    ),
  );

type Searchable = {
  image: DashImage;
  words: Set<string>;
};

const searchableFor = (image: DashImage): Searchable => {
  const collectionWords = normalise(collectionById(image.collection).name).split(' ');
  const source = [
    image.filename.replace(/\.[a-z0-9]+$/i, ''),
    image.description,
    ...image.tags,
    ...collectionWords,
  ].join(' ');
  const words = new Set(normalise(source).split(' ').filter(Boolean).map(stem));
  return { image, words };
};

export const queryTokenCount = (query: string) => tokenise(query).length;

/**
 * Mock natural-language matching over the sample library. It scores tag,
 * description and filename words, plus a small synonym map, so the UI can
 * behave like a visual search without any backend or model calls.
 */
export const searchDashboardImages = (
  images: DashImage[],
  query: string,
  options?: { requireAll?: boolean },
): SearchHit[] => {
  const tokens = tokenise(query);
  if (!tokens.length) return [];

  const hits: (SearchHit & { score: number; coverage: number })[] = [];

  for (const image of images) {
    const { words } = searchableFor(image);
    const matched: string[] = [];
    let score = 0;
    let literalHits = 0;

    for (const token of tokens) {
      const variants = Array.from(new Set([token, ...(RELATED[token] ?? [])].map(stem)));
      let best = 0;
      let literal = false;

      for (const variant of variants) {
        const isLiteral = variant === token;
        let value = 0;

        if (words.has(variant)) {
          value = isLiteral ? 3 : 1.7;
        } else if (variant.length >= 4 && Array.from(words).some((word) => word.startsWith(variant))) {
          value = isLiteral ? 2.2 : 1.2;
        } else if (variant.length >= 4 && Array.from(words).some((word) => word.includes(variant))) {
          value = isLiteral ? 1.4 : 0.8;
        }

        if (value > best || (value === best && value > 0 && isLiteral)) {
          best = value;
          literal = isLiteral;
        }
      }

      if (best > 0) {
        matched.push(token);
        score += best;
        if (literal) literalHits += 1;
      }
    }

    const coverage = matched.length / tokens.length;
    if (matched.length === 0 || coverage < 0.5 || literalHits === 0) continue;
    if (options?.requireAll && coverage < 1) continue;

    const similarity =
      coverage === 1
        ? literalHits === tokens.length
          ? Math.min(98, Math.round(90 + Math.min(8, score)))
          : Math.min(84, Math.round(76 + Math.min(8, score)))
        : Math.max(62, Math.min(82, Math.round(56 + coverage * 26 + score * 0.6)));

    hits.push({ image, similarity, matched, score, coverage });
  }

  return hits
    .sort((a, b) => b.coverage - a.coverage || b.score - a.score || b.image.addedAt - a.image.addedAt)
    .map(({ image, similarity, matched }) => ({ image, similarity, matched }));
};

const hoursAgo = (hours: number) => BASE_TIME - hours * 60 * 60 * 1000;

const recentSeed = (query: string, when: string, at: number): RecentSearch => ({
  id: normalise(query).replace(/\s+/g, '-'),
  query,
  when,
  at,
  results: searchDashboardImages(INITIAL_IMAGES, query).length,
});

export const INITIAL_RECENT_SEARCHES: RecentSearch[] = [
  recentSeed('A person wearing a red shirt.', '2 hours ago', hoursAgo(2)),
  recentSeed('A golden retriever playing in a park.', 'Yesterday', hoursAgo(26)),
  recentSeed('A sunset over the ocean.', 'Yesterday', hoursAgo(30)),
  recentSeed('A car parked near a building.', '3 days ago', hoursAgo(74)),
];

export const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const MAX_UPLOAD_FILES = 20;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export const isAcceptedImage = (file: File) =>
  ACCEPTED_TYPES.includes(file.type) || /\.(jpe?g|png|webp|gif|avif)$/i.test(file.name);

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'upload';

export const collectionOptions = COLLECTIONS.map((collection) => ({
  value: collection.id,
  label: collection.name,
}));

/* ------------------------------------------------------------------ *
 * Deterministic mock metadata used by the richer dashboard surfaces.
 * Everything below is generated locally from the sample library and is
 * explicitly labelled as simulated in the UI.
 * ------------------------------------------------------------------ */

const hashText = (value: string) => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
};

export const titleTag = (value: string) =>
  value
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());

export const formatFor = (image: DashImage) => {
  const match = image.filename.match(/\.([a-z0-9]+)$/i);
  if (match) return match[1].toUpperCase();
  if (image.source === 'upload' && image.src?.startsWith('data:')) {
    return image.src.slice(5, image.src.indexOf(';')).split('/')[1]?.toUpperCase() ?? 'IMAGE';
  }
  return 'JPG';
};

export const estimatedBytes = (image: DashImage) => {
  const pixels = Math.max(1, image.width * image.height);
  return Math.round((pixels * 0.36 + hashText(image.id) % 48000) / 1024) * 1024;
};

const GENERIC_TAGS = new Set([
  'photo',
  'image',
  'object',
  'objects',
  'upload',
  'local',
  'sample',
  'stock',
  'unsplash',
  'background',
]);

export type Detection = {
  label: string;
  confidence: number;
  box: { x: number; y: number; width: number; height: number };
};

export const mockDetections = (image: DashImage): Detection[] => {
  const meaningful = image.tags.filter((tag) => !GENERIC_TAGS.has(tag.toLowerCase()));
  const labels = (meaningful.length ? meaningful : ['object']).slice(0, 3);
  return labels.map((label, index) => {
    const seed = hashText(`${image.id}-${label}-${index}`);
    return {
      label: titleTag(label),
      confidence: 0.74 + (seed % 23) / 100,
      box: {
        x: 6 + (seed % 26),
        y: 8 + ((seed >> 3) % 30),
        width: 30 + ((seed >> 5) % 34),
        height: 28 + ((seed >> 7) % 30),
      },
    };
  });
};

export const objectCount = (images: DashImage[]) =>
  images.reduce((total, image) => total + mockDetections(image).length, 0);

export type MockExif = {
  camera: string;
  lens: string;
  iso: number;
  aperture: string;
  shutter: string;
  focal: string;
  taken: string;
  colourSpace: string;
};

export const mockExif = (image: DashImage): MockExif => {
  const seed = hashText(image.id);
  const cameras = ['Sony A7 IV', 'Canon EOS R6', 'Fujifilm X-T5', 'Nikon Z6 II', 'Leica Q3'];
  const lenses = ['35mm f/1.8', '50mm f/1.4', '24-70mm f/2.8', '85mm f/1.8', '16-35mm f/4'];
  const apertures = ['f/1.8', 'f/2.8', 'f/4', 'f/5.6', 'f/8'];
  const shutters = ['1/125 s', '1/250 s', '1/500 s', '1/1000 s', '1/60 s'];
  const focals = ['24 mm', '35 mm', '50 mm', '85 mm', '105 mm'];
  return {
    camera: cameras[seed % cameras.length],
    lens: lenses[(seed >> 2) % lenses.length],
    iso: [100, 160, 200, 400, 640, 800][(seed >> 4) % 6],
    aperture: apertures[(seed >> 3) % apertures.length],
    shutter: shutters[(seed >> 5) % shutters.length],
    focal: focals[(seed >> 6) % focals.length],
    taken: dateLabel(image.addedAt),
    colourSpace: 'sRGB IEC61966-2.1',
  };
};

export type QualityIssueType = 'blurry' | 'low-resolution' | 'too-dark' | 'overexposed';

export type QualityMeta = {
  label: string;
  description: string;
  suggestion: string;
};

export const QUALITY_META: Record<QualityIssueType, QualityMeta> = {
  blurry: {
    label: 'Possibly blurry',
    description: 'Low edge sharpness detected in the frame.',
    suggestion: 'Review focus before using this image in a deliverable.',
  },
  'low-resolution': {
    label: 'Low resolution',
    description: 'Below the 12 MP threshold for full-width layouts.',
    suggestion: 'Use at smaller sizes or replace with a higher-resolution file.',
  },
  'too-dark': {
    label: 'Underexposed',
    description: 'Shadow detail is likely to be crushed.',
    suggestion: 'Lift shadows or reshoot with more ambient light.',
  },
  overexposed: {
    label: 'Overexposed',
    description: 'Highlights are clipping in the brightest areas.',
    suggestion: 'Reduce exposure or recover the highlights in post.',
  },
};

export const QUALITY_ORDER: QualityIssueType[] = [
  'blurry',
  'low-resolution',
  'too-dark',
  'overexposed',
];

export type QualityIssue = {
  image: DashImage;
  types: QualityIssueType[];
  severity: number;
};

export const buildQualityIssues = (images: DashImage[]): QualityIssue[] => {
  const issues: QualityIssue[] = [];
  for (const image of images) {
    const seed = hashText(image.id);
    const types: QualityIssueType[] = [];
    if (seed % 11 === 0) types.push('blurry');
    if (seed % 13 === 0) types.push('low-resolution');
    if (seed % 17 === 0) types.push('too-dark');
    if (seed % 19 === 0) types.push('overexposed');
    if (!types.length) continue;
    issues.push({ image, types, severity: 42 + (seed % 55) });
  }
  return issues.sort((a, b) => b.severity - a.severity);
};

export const severityLabel = (severity: number) =>
  severity >= 78 ? 'High' : severity >= 58 ? 'Medium' : 'Low';

export type DuplicateKind = 'exact' | 'near';

export type DuplicateGroup = {
  id: string;
  kind: DuplicateKind;
  similarity: number;
  note: string;
  images: DashImage[];
};

type DuplicateSeed = Omit<DuplicateGroup, 'images'> & { imageIds: string[] };

const DUPLICATE_SEED: DuplicateSeed[] = [
  {
    id: 'dup-cameras',
    kind: 'exact',
    similarity: 100,
    note: 'Same framing and dimensions in this simulated candidate pair.',
    imageIds: ['camera', 'camera-2'],
  },
  {
    id: 'dup-warehouse',
    kind: 'exact',
    similarity: 99,
    note: 'Duplicate storage-area shot with identical metadata.',
    imageIds: ['warehouse', 'warehouse-2'],
  },
  {
    id: 'dup-portrait',
    kind: 'near',
    similarity: 94,
    note: 'Slightly different pose and crop, same subject.',
    imageIds: ['portrait-woman', 'portrait-woman-2'],
  },
  {
    id: 'dup-bicycle',
    kind: 'near',
    similarity: 89,
    note: 'Same bicycle, different framing on the street.',
    imageIds: ['bicycle', 'bicycle-street'],
  },
  {
    id: 'dup-coffee',
    kind: 'near',
    similarity: 86,
    note: 'Near-identical still life with a changed angle.',
    imageIds: ['coffee', 'coffee-latte'],
  },
  {
    id: 'dup-cars',
    kind: 'near',
    similarity: 81,
    note: 'Same car model captured from two positions.',
    imageIds: ['car', 'car-parked'],
  },
];

export const buildDuplicateGroups = (images: DashImage[]): DuplicateGroup[] =>
  DUPLICATE_SEED.map((seed) => ({
    ...seed,
    images: seed.imageIds
      .map((id) => images.find((image) => image.id === id))
      .filter((image): image is DashImage => Boolean(image)),
  })).filter((group) => group.images.length >= 2);

/* ---------------------------- Smart groups --------------------------- */

export type SmartGroup = {
  id: string;
  name: string;
  description: string;
  keyword: string;
  collection: CollectionId | 'any';
  createdAt: number;
};

export const SMART_GROUP_SEED: SmartGroup[] = [
  {
    id: 'group-red-apparel',
    name: 'Red apparel',
    description: 'Anything red in the clothing and fashion set.',
    keyword: 'red',
    collection: 'any',
    createdAt: BASE_TIME - 2 * 60 * 60 * 1000,
  },
  {
    id: 'group-desk-setups',
    name: 'Desk setups',
    description: 'Workspaces, laptops and desk-level still lifes.',
    keyword: 'desk',
    collection: 'workspace',
    createdAt: BASE_TIME - 26 * 60 * 60 * 1000,
  },
  {
    id: 'group-dogs',
    name: 'Dogs outdoors',
    description: 'Retrievers, puppies and park scenes.',
    keyword: 'dog',
    collection: 'outdoors',
    createdAt: BASE_TIME - 50 * 60 * 60 * 1000,
  },
  {
    id: 'group-vehicles',
    name: 'Vehicles on streets',
    description: 'Cars, bicycles and street-level vehicle shots.',
    keyword: 'car',
    collection: 'outdoors',
    createdAt: BASE_TIME - 96 * 60 * 60 * 1000,
  },
];

const groupHaystack = (image: DashImage) =>
  `${image.filename} ${image.description} ${image.tags.join(' ')}`.toLowerCase();

export const matchesSmartGroup = (image: DashImage, group: SmartGroup) => {
  if (group.collection !== 'any' && image.collection !== group.collection) return false;
  const keywords = group.keyword
    .toLowerCase()
    .split(/[,\s]+/)
    .map((word) => word.trim())
    .filter(Boolean);
  if (!keywords.length) return false;
  const haystack = groupHaystack(image);
  return keywords.some((keyword) => haystack.includes(keyword));
};

export const groupMatches = (images: DashImage[], group: SmartGroup) =>
  images.filter((image) => matchesSmartGroup(image, group));

/* --------------------------- Visual clusters ------------------------- */

export type Cluster = {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  collection: CollectionId;
};

export const CLUSTER_SEED: Cluster[] = [
  {
    id: 'cluster-workspaces',
    name: 'Workspaces & desks',
    description: 'Laptops, coffee cups and desk-level scenes.',
    keywords: ['laptop', 'desk', 'workspace', 'office', 'coffee', 'phone', 'chair'],
    collection: 'workspace',
  },
  {
    id: 'cluster-people',
    name: 'People & fashion',
    description: 'Portraits, teams and street style.',
    keywords: ['person', 'portrait', 'woman', 'man', 'people', 'team', 'fashion', 'model'],
    collection: 'people',
  },
  {
    id: 'cluster-outdoors',
    name: 'Outdoors & travel',
    description: 'Coastlines, streets, parks and vehicles.',
    keywords: ['car', 'street', 'dog', 'park', 'sunset', 'beach', 'bicycle', 'travel', 'ocean'],
    collection: 'outdoors',
  },
  {
    id: 'cluster-product',
    name: 'Product & gear',
    description: 'Cameras, watches and studio hardware.',
    keywords: ['camera', 'watch', 'headphones', 'shoes', 'backpack', 'sunglasses', 'store', 'warehouse'],
    collection: 'product',
  },
];

export const matchesCluster = (image: DashImage, cluster: Cluster) => {
  const haystack = groupHaystack(image);
  return cluster.keywords.some((keyword) => haystack.includes(keyword));
};

export const clusterMatches = (images: DashImage[], cluster: Cluster) =>
  images.filter((image) => matchesCluster(image, cluster));

export const unassignedImages = (images: DashImage[], clusters: Cluster[]) =>
  images.filter((image) => !clusters.some((cluster) => matchesCluster(image, cluster)));

/* ---------------- Attribute-Based Grouping (New Feature) ------------- */

export type GroupingMode = 'overlapping' | 'exclusive';

export type GroupCriterion = {
  id: string;
  name: string;
  keywords: string[];
  description?: string;
};

export type AttributeGroupResult = {
  id: string;
  name: string;
  keywords: string[];
  images: DashImage[];
  count: number;
  percentage: number;
};

export type GroupingAnalysis = {
  mode: GroupingMode;
  totalImages: number;
  groups: AttributeGroupResult[];
  bothCount?: number;
  unassignedCount: number;
  unassignedImages: DashImage[];
};

export const GROUPING_PRESETS: { id: string; title: string; criteria: GroupCriterion[] }[] = [
  {
    id: 'sports',
    title: 'Sports & Gear (Bats vs Balls)',
    criteria: [
      { id: 'bats', name: 'Cricket bats & rackets', keywords: ['bat', 'racket', 'paddle', 'sports', 'game'] },
      { id: 'balls', name: 'Balls & equipment', keywords: ['ball', 'tennis', 'cricket', 'game', 'sports'] },
    ],
  },
  {
    id: 'vehicles-commute',
    title: 'Vehicles & Commute (Cars vs Bicycles)',
    criteria: [
      { id: 'cars', name: 'Cars & Automobiles', keywords: ['car', 'automobile', 'vehicle', 'parking'] },
      { id: 'bicycles', name: 'Bicycles & Cycles', keywords: ['bicycle', 'bike', 'cyclist', 'ride'] },
    ],
  },
  {
    id: 'people-portraits',
    title: 'People & Teams (Portraits vs Groups)',
    criteria: [
      { id: 'portraits', name: 'Individual Portraits', keywords: ['portrait', 'man', 'woman', 'face'] },
      { id: 'teams', name: 'Teams & Groups', keywords: ['team', 'group', 'people', 'meeting', 'collaborate'] },
    ],
  },
  {
    id: 'workspace-tech',
    title: 'Workspace Tech (Laptops vs Hardware)',
    criteria: [
      { id: 'laptops', name: 'Laptops & Screens', keywords: ['laptop', 'screen', 'code', 'computer'] },
      { id: 'hardware', name: 'Cameras & Audio Gear', keywords: ['camera', 'headphones', 'watch', 'hardware'] },
    ],
  },
];

export const runAttributeGrouping = (
  images: DashImage[],
  criteria: GroupCriterion[],
  mode: GroupingMode = 'overlapping',
): GroupingAnalysis => {
  const total = images.length;
  if (!total || !criteria.length) {
    return {
      mode,
      totalImages: total,
      groups: [],
      unassignedCount: total,
      unassignedImages: images,
    };
  }

  if (mode === 'overlapping') {
    const groups: AttributeGroupResult[] = criteria.map((criterion) => {
      const matched = images.filter((image) => {
        const text = groupHaystack(image);
        return criterion.keywords.some((kw) => text.includes(kw.toLowerCase()));
      });
      return {
        id: criterion.id,
        name: criterion.name,
        keywords: criterion.keywords,
        images: matched,
        count: matched.length,
        percentage: total > 0 ? Math.round((matched.length / total) * 100) : 0,
      };
    });

    const unassigned = images.filter((image) => {
      const text = groupHaystack(image);
      return !criteria.some((c) => c.keywords.some((kw) => text.includes(kw.toLowerCase())));
    });

    const matchesAll = images.filter((image) => {
      const text = groupHaystack(image);
      return criteria.every((c) => c.keywords.some((kw) => text.includes(kw.toLowerCase())));
    });

    return {
      mode,
      totalImages: total,
      groups,
      bothCount: criteria.length === 2 ? matchesAll.length : undefined,
      unassignedCount: unassigned.length,
      unassignedImages: unassigned,
    };
  }

  // Exclusive mode: each image is assigned to the best-matching group only
  const groupBuckets: Record<string, DashImage[]> = {};
  criteria.forEach((c) => {
    groupBuckets[c.id] = [];
  });
  const unassigned: DashImage[] = [];

  images.forEach((image) => {
    const text = groupHaystack(image);
    let bestScore = 0;
    let bestGroupId: string | null = null;

    criteria.forEach((c) => {
      let score = 0;
      c.keywords.forEach((kw) => {
        if (text.includes(kw.toLowerCase())) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        bestGroupId = c.id;
      }
    });

    if (bestGroupId && bestScore > 0) {
      groupBuckets[bestGroupId].push(image);
    } else {
      unassigned.push(image);
    }
  });

  const groups: AttributeGroupResult[] = criteria.map((criterion) => {
    const matched = groupBuckets[criterion.id] || [];
    return {
      id: criterion.id,
      name: criterion.name,
      keywords: criterion.keywords,
      images: matched,
      count: matched.length,
      percentage: total > 0 ? Math.round((matched.length / total) * 100) : 0,
    };
  });

  return {
    mode,
    totalImages: total,
    groups,
    unassignedCount: unassigned.length,
    unassignedImages: unassigned,
  };
};

/* ------------------------------- Exports ----------------------------- */

export type ExportFormat = 'json' | 'csv' | 'zip';
export type ExportStatus = 'queued' | 'processing' | 'completed';

export type ExportJob = {
  id: string;
  name: string;
  format: ExportFormat;
  scope: string;
  imageIds: string[];
  count: number;
  createdAt: number;
  createdLabel: string;
  status: ExportStatus;
  progress: number;
  includeMetadata?: boolean;
};

const exportSeed = (
  id: string,
  name: string,
  scope: string,
  imageIds: string[],
  daysAgo: number,
  format: ExportFormat = 'json',
): ExportJob => {
  const createdAt = BASE_TIME - daysAgo * 24 * 60 * 60 * 1000;
  return {
    id,
    name,
    format,
    scope,
    imageIds,
    count: imageIds.length,
    createdAt,
    createdLabel: dateLabel(createdAt),
    status: 'completed',
    progress: 100,
  };
};

export const EXPORT_SEED: ExportJob[] = [
  exportSeed(
    'export-campaign',
    'Autumn campaign shortlist',
    'Collection · Outdoors',
    ['car-parked', 'sunset-beach', 'golden-retriever', 'ocean-aerial', 'bicycle', 'sunset-waves'],
    1,
  ),
  exportSeed(
    'export-workspace',
    'Workspace hero images',
    'Collection · Workspace',
    ['laptop-desk', 'desk-setup', 'workspace', 'coffee'],
    3,
    'csv',
  ),
  exportSeed(
    'export-portraits',
    'Portrait selects',
    'Collection · People',
    ['portrait-man', 'portrait-woman', 'team'],
    6,
  ),
];

export const exportManifest = (
  job: ExportJob,
  images: DashImage[],
  options?: { includeMetadata?: boolean },
) => {
  const selected = images.filter((image) => job.imageIds.includes(image.id));
  if (job.format === 'csv') {
    const header = options?.includeMetadata
      ? 'filename,collection,width,height,format,tags'
      : 'filename,collection,width,height';
    const rows = selected.map((image) => {
      const base = [
        image.filename,
        image.collection,
        String(image.width),
        String(image.height),
      ];
      if (options?.includeMetadata) {
        base.push(formatFor(image), `"${image.tags.join('; ')}"`);
      }
      return base.join(',');
    });
    return [header, ...rows].join('\n');
  }

  if (job.format === 'zip') {
    return JSON.stringify(
      {
        archiveName: `${job.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip`,
        packageType: 'Automated Attribute Group ZIP Bundle',
        exportedAt: new Date().toISOString(),
        prototype: true,
        disclaimer: 'Frontend prototype archive representation. Image binaries are indexed locally.',
        archiveStructure: {
          root: `${job.name}/`,
          totalFiles: selected.length,
          files: selected.map((img) => ({
            path: `${job.name}/${img.filename}`,
            sizeBytes: estimatedBytes(img),
            collection: img.collection,
            tags: img.tags,
          })),
        },
        metadataManifest: {
          exportId: job.id,
          scope: job.scope,
          images: selected.map((image) => ({
            filename: image.filename,
            description: image.description,
            width: image.width,
            height: image.height,
            format: formatFor(image),
            tags: image.tags,
            ...(options?.includeMetadata
              ? { exifMock: mockExif(image), detectionsMock: mockDetections(image) }
              : {}),
          })),
        },
      },
      null,
      2,
    );
  }

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      prototype: true,
      note: 'VisualFind frontend prototype manifest. Image binaries are not bundled.',
      export: { id: job.id, name: job.name, scope: job.scope, format: job.format },
      images: selected.map((image) => ({
        filename: image.filename,
        description: image.description,
        collection: image.collection,
        width: image.width,
        height: image.height,
        format: formatFor(image),
        tags: image.tags,
        ...(options?.includeMetadata
          ? { exifMock: mockExif(image), detectionsMock: mockDetections(image) }
          : {}),
      })),
    },
    null,
    2,
  );
};

export const attributeMatches = (image: DashImage, words: string[]) => {
  const haystack = groupHaystack(image);
  return words.some((word) => haystack.includes(word));
};

export const SEARCH_ATTRIBUTES: { id: string; label: string; words: string[] }[] = [
  { id: 'red', label: 'Red', words: ['red', 'crimson', 'scarlet'] },
  { id: 'blue', label: 'Blue', words: ['blue', 'navy', 'azure'] },
  { id: 'green', label: 'Green', words: ['green', 'grass', 'leaf', 'forest'] },
  { id: 'golden', label: 'Golden', words: ['golden', 'yellow', 'sunset', 'sun'] },
  { id: 'mono', label: 'Monochrome', words: ['black', 'white', 'grey', 'gray', 'monochrome'] },
  { id: 'warm', label: 'Warm tones', words: ['warm', 'orange', 'amber', 'pink', 'cozy'] },
];

