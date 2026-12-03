import { notFound } from 'next/navigation';
import { platforms, platformBySlug } from '@/content/solutions/platforms';
import { platformHref } from '@/content/solutions/navigation';
import { PlatformPage } from '@/components/solutions/solution-page';
import { createPageMetadata } from '@/lib/metadata';

// URL-specific static content may resolve before navigation; no runtime data is required.
export const instant = false;
export function generateStaticParams() { return platforms.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const platform = platformBySlug(slug);
  if (!platform) notFound();
  return createPageMetadata(platform, platformHref(slug));
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const platform = platformBySlug(slug);
  if (!platform) notFound();
  return <PlatformPage platform={platform} />;
}
