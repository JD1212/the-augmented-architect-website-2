import { industries } from './industries';
import { platforms } from './platforms';

export const industryHref = (slug: string) => `/industries/${slug}`;
export const platformHref = (slug: string) => `/integrations/${slug}`;
export const solutionPages = [
  { href: '/industries', title: 'Industry Solutions' },
  ...industries.map(industry => ({ href: industryHref(industry.slug), title: industry.title })),
  { href: '/integrations', title: 'Platforms & Integrations' },
  ...platforms.map(platform => ({ href: platformHref(platform.slug), title: platform.title })),
];
