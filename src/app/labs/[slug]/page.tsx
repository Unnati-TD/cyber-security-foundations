import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getLabConfig, LAB_CONFIGS } from '@/labs';
import { LabPageClient } from '@/components/labs/lab-page-client';

export function generateStaticParams() {
  return LAB_CONFIGS.map((lab) => ({ slug: lab.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lab = getLabConfig(slug);
  if (!lab) return { title: 'Lab Not Found — Cyber Foundations Lab' };
  return {
    title: `Lab ${lab.number}: ${lab.title} — Cyber Foundations Lab`,
    description: lab.description,
  };
}

export default async function LabPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lab = getLabConfig(slug);
  if (!lab) notFound();
  return <LabPageClient lab={lab} />;
}
