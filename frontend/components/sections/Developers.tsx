'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Code2,
  Database,
  ScanSearch,
  Boxes,
  Filter,
  ListOrdered,
  Copy,
  Check,
} from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';

const capabilities = [
  {
    icon: Code2,
    title: 'Proposed visual search API',
    description: 'A planned unified search endpoint for text, reference images and structured conditions.',
  },
  {
    icon: Database,
    title: 'Planned image indexing',
    description: 'Designed to ingest image collections and extract visual objects and attributes for querying.',
  },
  {
    icon: ScanSearch,
    title: 'Object highlights',
    description: 'Intended to return bounding boxes and object tags alongside each candidate match.',
  },
  {
    icon: Boxes,
    title: 'Embedding retrieval',
    description: 'Designed to combine visual and text embeddings to find semantically relevant images.',
  },
  {
    icon: Filter,
    title: 'Metadata filtering',
    description: 'Planned to narrow results with collection tags, date ranges and custom attributes.',
  },
  {
    icon: ListOrdered,
    title: 'Condition ranking',
    description: 'Designed to order hits by how completely they satisfy the requested query conditions.',
  },
];

const snippets = {
  curl: `curl https://api.visualfind.example/v1/search \\
  -H "Authorization: Bearer $VISUALFIND_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "collection": "catalog-2026",
    "query": "a person with a red backpack near a bicycle",
    "objects": ["person", "backpack", "bicycle"],
    "exclude": ["motorcycle"],
    "limit": 24
  }'`,
  ts: `import { VisualFind } from '@visualfind/sdk';

const client = new VisualFind({
  apiKey: process.env.VISUALFIND_KEY,
});

const results = await client.search({
  collection: 'catalog-2026',
  query: 'a person with a red backpack near a bicycle',
  conditions: [
    { object: 'person', op: 'and' },
    { object: 'backpack', op: 'and' },
    { object: 'motorcycle', op: 'not' },
  ],
  limit: 24,
});

for (const hit of results.items) {
  console.log(hit.score, hit.imageUrl, hit.boxes);
}`,
  py: `from visualfind import VisualFind
import os

client = VisualFind(api_key=os.environ["VISUALFIND_KEY"])

results = client.search(
    collection="catalog-2026",
    query="a person with a red backpack near a bicycle",
    objects=["person", "backpack", "bicycle"],
    exclude=["motorcycle"],
    limit=24,
)

for hit in results.items:
    print(hit.score, hit.image_url, hit.boxes)`,
};

type Tab = keyof typeof snippets;

const tabs: { key: Tab; label: string }[] = [
  { key: 'curl', label: 'cURL' },
  { key: 'ts', label: 'TypeScript' },
  { key: 'py', label: 'Python' },
];

function CodeLine({ line }: { line: string }) {
  const trimmed = line.trimStart();
  const isComment =
    trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('--');

  if (isComment) {
    return <span className="text-ivory/35">{line}</span>;
  }

  const parts = line.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)/g);

  return (
    <>
      {parts.map((part, index) =>
        /^["'`]/.test(part) ? (
          <span key={index} className="text-[#b7f699]">
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </>
  );
}

export function Developers() {
  const [tab, setTab] = useState<Tab>('curl');
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippets[tab]);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const lines = snippets[tab].split('\n');

  return (
    <section id="developers" className="section">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              title={
                <>
                  A search layer
                  <br />
                  for your image data.
                </>
              }
              description="VisualFind is being designed as an API-first platform: index a collection, submit a query and receive ranked image matches with object highlights and condition reports."
            />

            <div className="mt-8 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {capabilities.map((capability, index) => {
                const Icon = capability.icon;
                return (
                  <Reveal key={capability.title} delay={0.04 * index}>
                    <div className="group flex gap-3">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-8 border border-line bg-white/70 text-ink/60 transition-colors duration-300 group-hover:border-ink/20 group-hover:text-ink">
                        <Icon size={14} />
                      </span>
                      <div>
                        <h3 className="font-display text-[14px] font-semibold normal-case tracking-[-0.005em] text-ink">
                          {capability.title}
                        </h3>
                        <p className="mt-1 text-[12px] leading-5 text-ink/50">
                          {capability.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={0.2} className="mt-7">
              <div className="flex flex-wrap items-center gap-2">
                {['REST', 'JSON', 'Batch indexing planned', 'Webhooks planned'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line bg-white/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink/45"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="overflow-hidden rounded-16 border border-ink/15 bg-ink shadow-lift">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5">
                <div className="flex items-center gap-1 rounded-pill bg-white/[0.06] p-1">
                  {tabs.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={`rounded-pill px-3 py-1.5 text-[11px] font-medium transition-colors duration-200 ${
                        tab === item.key
                          ? 'bg-ivory text-ink'
                          : 'text-ivory/55 hover:text-ivory'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-banana/80">
                    Proposed API — Illustrative Example, Not Currently Executable
                  </span>
                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex items-center gap-1.5 rounded-8 border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[10px] font-medium text-ivory/70 transition-colors hover:bg-white/[0.1] hover:text-ivory"
                  >
                    {copied ? <Check size={11} /> : <Copy size={11} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto p-4 md:p-5">
                <pre className="min-w-[520px] font-mono text-[11.5px] leading-[22px] text-ivory/80 md:text-[12px]">
                  <code>
                    {lines.map((line, index) => (
                      <span key={index} className="flex gap-4">
                        <span className="w-5 shrink-0 select-none text-right text-ivory/20">
                          {index + 1}
                        </span>
                        <span className="whitespace-pre">
                          <CodeLine line={line} />
                        </span>
                      </span>
                    ))}
                  </code>
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
                <p className="text-[10px] text-ivory/35">
                  Illustrative surface only — no production endpoint exists yet.
                </p>
                <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-ivory/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-ivory/30" />
                  Planned
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
