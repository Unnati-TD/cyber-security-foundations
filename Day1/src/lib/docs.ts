import fs from 'node:fs';
import path from 'node:path';
import {
  getStudentDocBySlug,
  isAllowedStudentDocPath,
  STUDENT_DOCS,
  type StudentDocEntry,
} from '@/content/docs-manifest';

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface LoadedDoc {
  entry: StudentDocEntry;
  content: string;
  headings: TocHeading[];
  prev: StudentDocEntry | null;
  next: StudentDocEntry | null;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const lines = markdown.split(/\r?\n/);
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = /^(#{2,3})\s+(.+)$/.exec(line);
    if (!m) continue;
    const level = m[1].length as 2 | 3;
    const text = m[2].trim();
    headings.push({ id: slugifyHeading(text), text, level });
  }
  return headings;
}

export function loadStudentDoc(slug: string): LoadedDoc | null {
  const entry = getStudentDocBySlug(slug);
  if (!entry || !isAllowedStudentDocPath(entry.filePath)) {
    return null;
  }

  const docsRoot = path.resolve(process.cwd(), 'docs');
  const resolved = path.resolve(docsRoot, entry.filePath);
  if (!resolved.startsWith(docsRoot + path.sep) || resolved.includes('instructor-guide')) {
    return null;
  }
  if (!fs.existsSync(resolved)) {
    return null;
  }

  const content = fs.readFileSync(resolved, 'utf8');
  const idx = STUDENT_DOCS.findIndex((d) => d.slug === entry.slug);

  return {
    entry,
    content,
    headings: extractHeadings(content),
    prev: idx > 0 ? STUDENT_DOCS[idx - 1] : null,
    next: idx >= 0 && idx < STUDENT_DOCS.length - 1 ? STUDENT_DOCS[idx + 1] : null,
  };
}

export interface DocSearchItem {
  slug: string;
  title: string;
  section: string;
  summary: string;
  excerpt: string;
}

export function buildStudentSearchIndex(): DocSearchItem[] {
  return STUDENT_DOCS.map((entry) => {
    const loaded = loadStudentDoc(entry.slug);
    const plain = (loaded?.content ?? '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/[#>*_`]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 600);
    return {
      slug: entry.slug,
      title: entry.title,
      section: entry.section,
      summary: entry.summary,
      excerpt: plain,
    };
  });
}
