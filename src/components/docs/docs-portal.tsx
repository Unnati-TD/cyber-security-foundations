'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Search, XCircle } from 'lucide-react';
import type { StudentDocEntry } from '@/content/docs-manifest';
import type { DocSearchItem, TocHeading } from '@/lib/docs';
import { slugifyHeading } from '@/lib/docs-utils';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DocsPortalProps {
  entries: StudentDocEntry[];
  searchIndex: DocSearchItem[];
  current: StudentDocEntry;
  markdown: string;
  headings: TocHeading[];
  prev: StudentDocEntry | null;
  next: StudentDocEntry | null;
}

const SECTIONS: StudentDocEntry['section'][] = ['Start Here', 'Student Lab Guides', 'Reference'];

export function DocsPortal({
  entries,
  searchIndex,
  current,
  markdown,
  headings,
  prev,
  next,
}: DocsPortalProps) {
  const [query, setQuery] = useState('');
  const [kcChoice, setKcChoice] = useState<number | null>(null);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchIndex.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q)
    );
  }, [query, searchIndex]);

  const rewriteImageSrc = (src: unknown): string => {
    const s = typeof src === 'string' ? src : '';
    if (s.includes('assets/screenshots/')) {
      const filename = s.split('assets/screenshots/').pop();
      return `/screenshots/${filename}`;
    }
    if (s.includes('assets/diagrams/')) {
      const filename = s.split('assets/diagrams/').pop();
      return `/diagrams/${filename}`;
    }
    return s;
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)_220px]">
        {/* Left Sidebar Navigation */}
        <aside className="space-y-4">
          <div className="card-chunky space-y-3 p-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <span className="font-display text-sm font-extrabold">Student Docs</span>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search docs…"
                aria-label="Search documentation"
                className="h-10 pl-9 text-xs"
                data-testid="docs-search-input"
              />
            </div>

            {query.trim() ? (
              <div className="space-y-1.5" data-testid="docs-search-results">
                <p className="text-[11px] font-bold text-slate-500">
                  {searchResults.length} result(s)
                </p>
                {searchResults.map((res) => (
                  <Link
                    key={res.slug}
                    href={`/docs/${res.slug}`}
                    onClick={() => setQuery('')}
                    className="block rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <p className="font-display font-extrabold text-slate-900 dark:text-white">
                      {res.title}
                    </p>
                    <p className="line-clamp-2 text-[11px] text-slate-500">{res.summary}</p>
                  </Link>
                ))}
                {searchResults.length === 0 && (
                  <p className="text-xs text-slate-500">No matching guides found.</p>
                )}
              </div>
            ) : (
              <nav aria-label="Documentation sections" className="space-y-4">
                {SECTIONS.map((sec) => {
                  const items = entries.filter((e) => e.section === sec);
                  return (
                    <div key={sec}>
                      <p className="mb-1.5 px-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        {sec}
                      </p>
                      <ul className="space-y-1">
                        {items.map((item) => {
                          const active = item.slug === current.slug;
                          return (
                            <li key={item.slug}>
                              <Link
                                href={`/docs/${item.slug}`}
                                className={cn(
                                  'block rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors',
                                  active
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                                )}
                              >
                                {item.shortTitle}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </nav>
            )}
          </div>
        </aside>

        {/* Main Article Content */}
        <article className="card-chunky min-w-0 p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge variant="default">{current.section}</Badge>
            <span className="text-xs text-slate-500">{current.summary}</span>
          </div>

          <div className="docs-prose">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h2: ({ children }) => {
                  const txt = String(children);
                  return <h2 id={slugifyHeading(txt)}>{children}</h2>;
                },
                h3: ({ children }) => {
                  const txt = String(children);
                  return <h3 id={slugifyHeading(txt)}>{children}</h3>;
                },
                img: ({ src, alt }) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={rewriteImageSrc(src)} alt={alt ?? ''} loading="lazy" />
                ),
              }}
            >
              {markdown}
            </ReactMarkdown>
          </div>

          {/* Inline Knowledge Check */}
          {current.knowledgeCheck && (
            <div className="mt-8 rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800 dark:bg-indigo-950/35">
              <p className="font-display text-sm font-extrabold text-indigo-900 dark:text-indigo-200">
                Quick Knowledge Check
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                {current.knowledgeCheck.question}
              </p>
              <div className="mt-3 space-y-2">
                {current.knowledgeCheck.options.map((opt, idx) => {
                  const picked = kcChoice === idx;
                  const right = picked && idx === current.knowledgeCheck!.correctIndex;
                  const wrong = picked && idx !== current.knowledgeCheck!.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setKcChoice(idx)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold cursor-pointer',
                        right
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : wrong
                            ? 'border-red-400 bg-red-50 text-red-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      )}
                    >
                      <span>{opt}</span>
                      {right && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                      {wrong && <XCircle className="h-4 w-4 text-red-600" />}
                    </button>
                  );
                })}
              </div>
              {kcChoice !== null && (
                <p className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {current.knowledgeCheck.explanation}
                </p>
              )}
            </div>
          )}

          {/* Previous / Next navigation */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-200 pt-5 dark:border-slate-800">
            {prev ? (
              <Link href={`/docs/${prev.slug}`}>
                <Button variant="secondary" size="sm">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {prev.shortTitle}
                </Button>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/docs/${next.slug}`}>
                <Button variant="default" size="sm">
                  {next.shortTitle}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>
        </article>

        {/* Right Table of Contents */}
        <aside className="hidden lg:block">
          <div className="card-chunky sticky top-20 p-4">
            <p className="font-display mb-2 text-xs font-extrabold tracking-wide text-slate-500 uppercase">
              On This Page
            </p>
            {headings.length === 0 ? (
              <p className="text-xs text-slate-400">Overview</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
                    <a
                      href={`#${h.id}`}
                      className="block font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
