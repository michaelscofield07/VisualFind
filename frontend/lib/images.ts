export type VisualBox = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type VisualImage = {
  id: string;
  photo: string;
  alt: string;
  tags: string[];
  objects: VisualBox[];
  tint: 'butter' | 'mint' | 'lilac' | 'sakura' | 'sky' | 'honey' | 'blush';
  width: number;
  height: number;
};

export const unsplash = (photo: string, width = 1400) =>
  `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${width}&q=80`;

export const VISUAL_IMAGES: VisualImage[] = [
  {
    id: 'laptop-desk',
    photo: 'photo-1517336714731-489689fd1ca8',
    alt: 'A laptop keyboard lit by purple and blue light',
    tags: ['laptop', 'keyboard', 'tech'],
    objects: [{ label: 'laptop', x: 8, y: 18, w: 82, h: 62 }],
    tint: 'butter',
    width: 1600,
    height: 1067,
  },
  {
    id: 'desk-setup',
    photo: 'photo-1499750310107-5fef28a66643',
    alt: 'A laptop, phone and mug of coffee on a wooden desk',
    tags: ['laptop', 'phone', 'coffee', 'cup', 'desk'],
    objects: [
      { label: 'laptop', x: 4, y: 42, w: 62, h: 54 },
      { label: 'cup', x: 24, y: 28, w: 16, h: 24 },
      { label: 'phone', x: 62, y: 68, w: 30, h: 18 },
    ],
    tint: 'honey',
    width: 1600,
    height: 1067,
  },
  {
    id: 'workspace',
    photo: 'photo-1593642702821-c8da6771f0c6',
    alt: 'A laptop on a desk in front of a city view',
    tags: ['laptop', 'desk', 'window', 'city'],
    objects: [{ label: 'laptop', x: 16, y: 20, w: 70, h: 62 }],
    tint: 'sky',
    width: 1600,
    height: 1067,
  },
  {
    id: 'laptop-plant',
    photo: 'photo-1496181133206-80ce9b88a853',
    alt: 'An open laptop on a light wooden desk',
    tags: ['laptop', 'desk', 'plant'],
    objects: [{ label: 'laptop', x: 32, y: 26, w: 50, h: 50 }],
    tint: 'butter',
    width: 1600,
    height: 1067,
  },
  {
    id: 'phone',
    photo: 'photo-1511707171634-5f897ff02aa9',
    alt: 'A smartphone resting on a laptop keyboard',
    tags: ['phone', 'laptop', 'product'],
    objects: [
      { label: 'phone', x: 34, y: 8, w: 46, h: 80 },
      { label: 'laptop', x: 0, y: 36, w: 40, h: 62 },
    ],
    tint: 'lilac',
    width: 1000,
    height: 1500,
  },
  {
    id: 'coffee',
    photo: 'photo-1495474472287-4d71bcdd2085',
    alt: 'Three cups of coffee held together over a table',
    tags: ['coffee', 'cup', 'latte'],
    objects: [{ label: 'cup', x: 14, y: 12, w: 70, h: 66 }],
    tint: 'honey',
    width: 1200,
    height: 1600,
  },
  {
    id: 'coffee-latte',
    photo: 'photo-1509042239860-f550ce710b93',
    alt: 'Two latte cups on a table beside plants',
    tags: ['coffee', 'latte', 'cup'],
    objects: [{ label: 'cup', x: 10, y: 10, w: 76, h: 64 }],
    tint: 'butter',
    width: 1200,
    height: 1600,
  },
  {
    id: 'backpack',
    photo: 'photo-1553062407-98eeb64c6a62',
    alt: 'A navy backpack photographed against a white wall',
    tags: ['backpack', 'navy', 'product'],
    objects: [{ label: 'backpack', x: 26, y: 12, w: 46, h: 74 }],
    tint: 'sakura',
    width: 1000,
    height: 1500,
  },
  {
    id: 'bicycle',
    photo: 'photo-1485965120184-e220f721d03e',
    alt: 'A bicycle leaning against a dark wall',
    tags: ['bicycle', 'outdoor'],
    objects: [{ label: 'bicycle', x: 6, y: 34, w: 88, h: 46 }],
    tint: 'mint',
    width: 1600,
    height: 1067,
  },
  {
    id: 'bicycle-street',
    photo: 'photo-1507035895480-2b3156c31fc8',
    alt: 'An orange bicycle parked against a white wall',
    tags: ['bicycle', 'orange', 'outdoor'],
    objects: [{ label: 'bicycle', x: 6, y: 38, w: 86, h: 42 }],
    tint: 'sky',
    width: 1600,
    height: 1067,
  },
  {
    id: 'car',
    photo: 'photo-1494976388531-d1058494cdd8',
    alt: 'A black sports car on an open road',
    tags: ['car', 'vehicle', 'outdoor'],
    objects: [{ label: 'car', x: 4, y: 26, w: 92, h: 58 }],
    tint: 'blush',
    width: 1600,
    height: 1067,
  },
  {
    id: 'store',
    photo: 'photo-1441986300917-64674bd600d8',
    alt: 'A clothing store interior with rails of clothes',
    tags: ['store', 'clothing', 'retail'],
    objects: [{ label: 'rack', x: 4, y: 18, w: 92, h: 64 }],
    tint: 'butter',
    width: 1600,
    height: 1067,
  },
  {
    id: 'warehouse',
    photo: 'photo-1553413077-190dd305871c',
    alt: 'A warehouse aisle lined with tall shelving',
    tags: ['warehouse', 'boxes', 'shelves'],
    objects: [{ label: 'shelves', x: 4, y: 12, w: 92, h: 74 }],
    tint: 'honey',
    width: 1600,
    height: 1067,
  },
  {
    id: 'warehouse-2',
    photo: 'photo-1586528116311-ad8dd3c8310d',
    alt: 'Stacks of cardboard boxes in a storage facility',
    tags: ['warehouse', 'boxes'],
    objects: [{ label: 'boxes', x: 4, y: 10, w: 92, h: 78 }],
    tint: 'sky',
    width: 1600,
    height: 1067,
  },
  {
    id: 'lab',
    photo: 'photo-1532187863486-abf9dbad1b69',
    alt: 'A pipette above trays of laboratory sample wells',
    tags: ['lab', 'equipment', 'science'],
    objects: [{ label: 'equipment', x: 8, y: 26, w: 84, h: 60 }],
    tint: 'mint',
    width: 1600,
    height: 1067,
  },
  {
    id: 'camera',
    photo: 'photo-1452780212940-6f5c0d14d848',
    alt: 'A black DSLR camera on a white surface',
    tags: ['camera', 'product'],
    objects: [{ label: 'camera', x: 26, y: 24, w: 48, h: 50 }],
    tint: 'blush',
    width: 1600,
    height: 1067,
  },
  {
    id: 'camera-2',
    photo: 'photo-1526170375885-4d8ecf77b99f',
    alt: 'A white instant camera on a plain surface',
    tags: ['camera', 'product', 'instant'],
    objects: [{ label: 'camera', x: 22, y: 30, w: 52, h: 48 }],
    tint: 'lilac',
    width: 1600,
    height: 1067,
  },
  {
    id: 'camera-3',
    photo: 'photo-1516035069371-29a1b244cc32',
    alt: 'A close-up of a camera lens',
    tags: ['camera', 'lens', 'product'],
    objects: [{ label: 'camera', x: 14, y: 8, w: 72, h: 80 }],
    tint: 'butter',
    width: 1200,
    height: 1500,
  },
  {
    id: 'portrait-man',
    photo: 'photo-1500648767791-00dcc994a43e',
    alt: 'A portrait of a man in a grey shirt',
    tags: ['person', 'portrait'],
    objects: [{ label: 'person', x: 20, y: 4, w: 60, h: 92 }],
    tint: 'sky',
    width: 1000,
    height: 1500,
  },
  {
    id: 'portrait-woman',
    photo: 'photo-1494790108377-be9c29b29330',
    alt: 'A portrait of a smiling woman in a red top',
    tags: ['person', 'portrait', 'red'],
    objects: [{ label: 'person', x: 20, y: 4, w: 60, h: 92 }],
    tint: 'sakura',
    width: 1000,
    height: 1500,
  },
  {
    id: 'portrait-woman-2',
    photo: 'photo-1517841905240-472988babdf9',
    alt: 'A portrait of a woman in a blue hoodie',
    tags: ['person', 'portrait', 'blue'],
    objects: [{ label: 'person', x: 16, y: 4, w: 66, h: 92 }],
    tint: 'lilac',
    width: 1000,
    height: 1500,
  },
  {
    id: 'portrait-man-2',
    photo: 'photo-1506794778202-cad84cf45f1d',
    alt: 'A portrait of a man in a dark jacket',
    tags: ['person', 'portrait'],
    objects: [{ label: 'person', x: 18, y: 4, w: 64, h: 92 }],
    tint: 'sky',
    width: 1000,
    height: 1500,
  },
  {
    id: 'team',
    photo: 'photo-1517245386807-bb43f82c33c4',
    alt: 'People working together at laptops in a meeting',
    tags: ['person', 'laptop', 'office', 'meeting'],
    objects: [
      { label: 'person', x: 8, y: 14, w: 32, h: 66 },
      { label: 'laptop', x: 42, y: 44, w: 38, h: 36 },
    ],
    tint: 'butter',
    width: 1600,
    height: 1067,
  },
  {
    id: 'team-2',
    photo: 'photo-1521737604893-d14cc237f11d',
    alt: 'A team working around a table in a bright office',
    tags: ['person', 'office', 'team'],
    objects: [
      { label: 'person', x: 8, y: 14, w: 26, h: 66 },
      { label: 'person', x: 42, y: 16, w: 26, h: 62 },
    ],
    tint: 'mint',
    width: 1600,
    height: 1067,
  },
  {
    id: 'watch',
    photo: 'photo-1523275335684-37898b6baf30',
    alt: 'A white smartwatch on a white surface',
    tags: ['watch', 'product'],
    objects: [{ label: 'watch', x: 24, y: 24, w: 52, h: 48 }],
    tint: 'butter',
    width: 1400,
    height: 1400,
  },
  {
    id: 'headphones',
    photo: 'photo-1505740420928-5e560c06d30e',
    alt: 'Black headphones on a yellow background',
    tags: ['headphones', 'product'],
    objects: [{ label: 'headphones', x: 22, y: 16, w: 56, h: 62 }],
    tint: 'honey',
    width: 1400,
    height: 1400,
  },
  {
    id: 'shoes',
    photo: 'photo-1542291026-7eec264c27ff',
    alt: 'A red running shoe on a red background',
    tags: ['shoes', 'product', 'red'],
    objects: [{ label: 'shoe', x: 16, y: 34, w: 64, h: 34 }],
    tint: 'sakura',
    width: 1400,
    height: 1400,
  },
  {
    id: 'sunglasses',
    photo: 'photo-1572635196237-14b3f281503f',
    alt: 'Black sunglasses on a white surface',
    tags: ['sunglasses', 'product'],
    objects: [{ label: 'sunglasses', x: 20, y: 34, w: 60, h: 28 }],
    tint: 'butter',
    width: 1400,
    height: 1400,
  },
  {
    id: 'shirt',
    photo: 'photo-1521572163474-6864f9cf17ab',
    alt: 'A person wearing a white t-shirt, seen from behind',
    tags: ['person', 'shirt', 'white'],
    objects: [{ label: 'shirt', x: 24, y: 26, w: 52, h: 56 }],
    tint: 'sky',
    width: 1200,
    height: 1500,
  },
  {
    id: 'chair',
    photo: 'photo-1503602642458-232111445657',
    alt: 'A white stool in a bright room',
    tags: ['chair', 'product'],
    objects: [{ label: 'chair', x: 28, y: 12, w: 44, h: 72 }],
    tint: 'mint',
    width: 1200,
    height: 1500,
  },
  {
    id: 'dog',
    photo: 'photo-1517849845537-4d257902454a',
    alt: 'A pug looking toward the camera on a yellow background',
    tags: ['dog', 'animal'],
    objects: [{ label: 'dog', x: 16, y: 14, w: 68, h: 70 }],
    tint: 'blush',
    width: 1200,
    height: 1500,
  },
  {
    id: 'fashion',
    photo: 'photo-1483985988355-763728e1935b',
    alt: 'A woman carrying shopping bags on a city street',
    tags: ['person', 'fashion', 'shopping'],
    objects: [
      { label: 'person', x: 4, y: 8, w: 46, h: 84 },
      { label: 'bag', x: 8, y: 52, w: 26, h: 32 },
    ],
    tint: 'sakura',
    width: 1600,
    height: 1067,
  },
  {
    id: 'fashion-2',
    photo: 'photo-1445205170230-053b83016050',
    alt: 'Clothes on rails in a boutique',
    tags: ['clothing', 'store', 'fashion'],
    objects: [{ label: 'clothing', x: 4, y: 8, w: 92, h: 84 }],
    tint: 'lilac',
    width: 1600,
    height: 1067,
  },
  {
    id: 'code',
    photo: 'photo-1461749280684-dccba630e2f6',
    alt: 'A screen filled with source code',
    tags: ['code', 'tech', 'screen'],
    objects: [{ label: 'screen', x: 4, y: 6, w: 92, h: 84 }],
    tint: 'mint',
    width: 1600,
    height: 1067,
  },
  {
    id: 'circuit',
    photo: 'photo-1518770660439-4636190af475',
    alt: 'A close-up of a circuit board',
    tags: ['tech', 'circuit'],
    objects: [{ label: 'board', x: 6, y: 12, w: 88, h: 76 }],
    tint: 'sky',
    width: 1600,
    height: 1067,
  },
  {
    id: 'smartwatch',
    photo: 'photo-1546868871-7041f2a55e12',
    alt: 'A smartwatch with a dark strap',
    tags: ['watch', 'smartwatch', 'product'],
    objects: [{ label: 'watch', x: 26, y: 24, w: 48, h: 52 }],
    tint: 'blush',
    width: 1200,
    height: 1500,
  },
];

export const imageById = (id: string) =>
  VISUAL_IMAGES.find((image) => image.id === id) as VisualImage;

export const galleryImages = [
  'backpack',
  'portrait-woman',
  'bicycle',
  'coffee',
  'watch',
  'camera-2',
  'shoes',
  'team',
  'dog',
  'headphones',
  'fashion',
  'portrait-man',
  'sunglasses',
  'desk-setup',
  'portrait-woman-2',
  'camera-3',
].map(imageById);

export const marqueeRowOne = [
  'store',
  'watch',
  'shoes',
  'fashion',
  'sunglasses',
  'headphones',
  'shirt',
  'chair',
].map(imageById);

export const marqueeRowTwo = [
  'camera-2',
  'bicycle',
  'car',
  'dog',
  'coffee',
  'warehouse',
  'lab',
  'desk-setup',
  'fashion-2',
].map(imageById);

export const useCaseImages = {
  commerce: imageById('fashion'),
  photography: imageById('camera-2'),
  warehouse: imageById('warehouse'),
  research: imageById('lab'),
};

export const heroImageStrip = ['backpack', 'bicycle', 'coffee', 'watch', 'shoes'].map(imageById);

export const demoImages = [
  'desk-setup',
  'workspace',
  'laptop-plant',
  'phone',
  'coffee',
  'coffee-latte',
  'backpack',
  'bicycle',
  'bicycle-street',
  'portrait-man',
  'portrait-woman',
  'portrait-woman-2',
  'portrait-man-2',
  'team',
  'team-2',
  'shirt',
  'car',
  'watch',
  'headphones',
  'shoes',
].map(imageById);

export type DemoCondition = {
  key: string;
  label: string;
  positive: boolean;
};

export type DemoExample = {
  id: string;
  query: string;
  conditions: DemoCondition[];
};

export const demoExamples: DemoExample[] = [
  {
    id: 'objects',
    query: 'Find images containing a laptop, phone and coffee cup.',
    conditions: [
      { key: 'laptop', label: 'laptop', positive: true },
      { key: 'phone', label: 'phone', positive: true },
      { key: 'coffee', label: 'coffee cup', positive: true },
    ],
  },
  {
    id: 'relationship',
    query: 'Find people working at a laptop.',
    conditions: [
      { key: 'person', label: 'person', positive: true },
      { key: 'laptop', label: 'laptop', positive: true },
    ],
  },
  {
    id: 'exclusion',
    query: 'Find laptops, but exclude phones.',
    conditions: [
      { key: 'laptop', label: 'laptop', positive: true },
      { key: 'phone', label: 'phone', positive: false },
    ],
  },
  {
    id: 'attributes',
    query: 'Find people wearing blue.',
    conditions: [
      { key: 'person', label: 'person', positive: true },
      { key: 'blue', label: 'blue', positive: true },
    ],
  },
];

export const KEYWORDS: { key: string; label: string; aliases: string[] }[] = [
  { key: 'laptop', label: 'laptop', aliases: ['laptop', 'macbook', 'computer'] },
  { key: 'phone', label: 'phone', aliases: ['phone', 'smartphone', 'mobile'] },
  { key: 'coffee', label: 'coffee cup', aliases: ['coffee', 'cup', 'mug', 'latte'] },
  { key: 'backpack', label: 'backpack', aliases: ['backpack', 'rucksack', 'bag'] },
  { key: 'bicycle', label: 'bicycle', aliases: ['bicycle', 'bike', 'cycling'] },
  { key: 'motorcycle', label: 'motorcycle', aliases: ['motorcycle', 'motorbike', 'scooter'] },
  { key: 'person', label: 'person', aliases: ['person', 'people', 'man', 'woman', 'someone'] },
  { key: 'blue', label: 'blue', aliases: ['blue'] },
  { key: 'red', label: 'red', aliases: ['red'] },
  { key: 'shirt', label: 'shirt', aliases: ['shirt', 't-shirt', 'tee'] },
  { key: 'car', label: 'car', aliases: ['car', 'vehicle', 'automobile'] },
  { key: 'watch', label: 'watch', aliases: ['watch', 'smartwatch'] },
  { key: 'shoes', label: 'shoes', aliases: ['shoe', 'sneaker', 'trainer'] },
  { key: 'camera', label: 'camera', aliases: ['camera', 'dslr'] },
  { key: 'warehouse', label: 'warehouse', aliases: ['warehouse', 'storage'] },
  { key: 'dog', label: 'dog', aliases: ['dog', 'puppy'] },
  { key: 'headphones', label: 'headphones', aliases: ['headphone', 'headphones', 'earphones'] },
];

const NEGATION = ['exclude', 'excluding', 'without', 'no ', 'not '];

export function parseConditions(query: string): DemoCondition[] {
  const text = ` ${query.toLowerCase()} `;
  const found: DemoCondition[] = [];

  for (const keyword of KEYWORDS) {
    const alias = keyword.aliases.find((candidate) => text.includes(candidate));
    if (!alias) continue;
    const index = text.indexOf(alias);
    const before = text.slice(Math.max(0, index - 24), index);
    const positive = !NEGATION.some((word) => before.includes(word));
    found.push({ key: keyword.key, label: keyword.label, positive });
  }

  return found;
}

export type MatchResult = {
  image: VisualImage;
  matched: DemoCondition[];
  unmatched: DemoCondition[];
  excluded: DemoCondition[];
  score: number;
};

export function matchImages(
  images: VisualImage[],
  conditions: DemoCondition[],
  exactOnly = false
): MatchResult[] {
  if (conditions.length === 0) return [];

  const results: MatchResult[] = [];

  for (const image of images) {
    const positives = conditions.filter((condition) => condition.positive);
    const negatives = conditions.filter((condition) => !condition.positive);

    const matched = positives.filter((condition) => image.tags.includes(condition.key));
    const unmatched = positives.filter((condition) => !image.tags.includes(condition.key));
    const excluded = negatives.filter((condition) => image.tags.includes(condition.key));

    if (excluded.length > 0) continue;
    if (matched.length === 0) continue;
    if (exactOnly && unmatched.length > 0) continue;

    results.push({
      image,
      matched,
      unmatched,
      excluded,
      score: Math.round((matched.length / Math.max(1, positives.length)) * 100),
    });
  }

  return results.sort((a, b) => b.score - a.score || a.image.id.localeCompare(b.image.id));
}

export type GroupingGroup = {
  id: string;
  name: string;
  filename: string;
  count: number;
  description: string;
  badge: string;
  previewPhotos: string[];
};

export const sampleGroupingDataset = {
  totalImages: 500,
  collectionName: 'Sports Equipment Archive',
  criteria: [
    { text: 'Cricket bat', type: 'include' as const },
    { text: 'Cricket ball', type: 'include' as const },
    { text: 'Both bat and ball', type: 'include' as const },
    { text: 'Exclude footballs', type: 'exclude' as const },
  ],
  overlapping: [
    {
      id: 'bat',
      name: 'Bat Images',
      filename: 'bat_images.zip',
      count: 126,
      description: 'Images containing bats (including items containing both)',
      badge: 'Overlapping',
      previewPhotos: [
        'photo-1593341646782-e0b495cff86d',
        'photo-1595210382266-2d0077c1f541',
        'photo-1540747913346-19e32dc3e97e',
      ],
    },
    {
      id: 'ball',
      name: 'Ball Images',
      filename: 'ball_images.zip',
      count: 218,
      description: 'Images containing balls (including items containing both)',
      badge: 'Overlapping',
      previewPhotos: [
        'photo-1587280501635-68a0e82cd5ff',
        'photo-1540747913346-19e32dc3e97e',
        'photo-1593341646782-e0b495cff86d',
      ],
    },
    {
      id: 'both',
      name: 'Bat + Ball',
      filename: 'bat_and_ball.zip',
      count: 74,
      description: 'Images where both bats and balls co-occur in the frame',
      badge: 'Co-occurrence',
      previewPhotos: [
        'photo-1595210382266-2d0077c1f541',
        'photo-1587280501635-68a0e82cd5ff',
        'photo-1593341646782-e0b495cff86d',
      ],
    },
  ],
  exclusive: [
    {
      id: 'bat-only',
      name: 'Bat Only',
      filename: 'bat_only.zip',
      count: 52,
      description: 'Contains bat only, no balls in frame',
      badge: 'Exclusive',
      previewPhotos: ['photo-1593341646782-e0b495cff86d'],
    },
    {
      id: 'ball-only',
      name: 'Ball Only',
      filename: 'ball_only.zip',
      count: 144,
      description: 'Contains ball only, no bats in frame',
      badge: 'Exclusive',
      previewPhotos: ['photo-1587280501635-68a0e82cd5ff'],
    },
    {
      id: 'both-exclusive',
      name: 'Both Bat & Ball',
      filename: 'bat_and_ball.zip',
      count: 74,
      description: 'Contains both bat and ball in frame',
      badge: 'Exclusive',
      previewPhotos: ['photo-1595210382266-2d0077c1f541'],
    },
    {
      id: 'neither',
      name: 'Neither / Other',
      filename: 'other_equipment.zip',
      count: 230,
      description: 'Other gear, venues or excluded football items',
      badge: 'Remaining',
      previewPhotos: ['photo-1461896836934-ffe607ba8211'],
    },
  ],
};
