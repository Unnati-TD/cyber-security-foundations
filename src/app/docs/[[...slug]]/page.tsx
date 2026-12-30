import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { STUDENT_DOCS } from '@/content/docs-manifest';
import { buildStudentSearchIndex, loadStudentDoc } from '@/lib/docs';
import { DocsPortal } from '@/components/docs/docs-portal';

export function generateStaticParams() {
  return [
    { slug: [] },
    ...STUDENT_DOCS.map((doc) => ({ slug: doc.slug.split('/') })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const joined = slug?.length ? slug.join('/') : 'getting-started';
  const loaded = loadStudentDoc(joined);
  if (!loaded) return { title: 'Docs Not Found — Cyber Foundations Lab' };
  return {
    title: `${loaded.entry.title} — Cyber Foundations Lab Docs`,
    description: loaded.entry.summary,
  };
}

export default async function DocsPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const joined = slug?.length ? slug.join('/') : 'getting-started';
  const loaded = loadStudentDoc(joined);
  if (!loaded) notFound();

  const searchIndex = buildStudentSearchIndex();

  return (
    <DocsPortal
      entries={STUDENT_DOCS}
      searchIndex={searchIndex}
      current={loaded.entry}
      markdown={loaded.content}
      headings={loaded.headings}
      prev={loaded.prev}
      next={loaded.next}
    />
  );
}
