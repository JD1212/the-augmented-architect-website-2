import { notFound } from 'next/navigation';
import { industries, industryBySlug } from '@/content/solutions/industries';
import { industryHref } from '@/content/solutions/navigation';
import { IndustryPage } from '@/components/solutions/solution-page';
import { createPageMetadata } from '@/lib/metadata';

// URL-specific static content may resolve before navigation; no runtime data is required.
export const instant = false;
export function generateStaticParams() { return industries.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const industry = industryBySlug(slug);
  if (!industry) notFound();
  return createPageMetadata(industry, industryHref(slug));
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const industry = industryBySlug(slug);
  if (!industry) notFound();
  return <IndustryPage industry={industry} />;
}
