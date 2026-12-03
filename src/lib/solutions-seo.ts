import { site } from '@/content/site';
import type { SolutionFaq } from '@/content/solutions/types';

export type BreadcrumbItem = { label: string; href: string };
export function solutionStructuredData(title: string, description: string, path: string, breadcrumbs: BreadcrumbItem[], faqs: SolutionFaq[] = [], collection = false) {
  const url = new URL(path, site.url).href;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': collection ? 'CollectionPage' : 'WebPage', '@id': url, name: title, description, url, isPartOf: { '@id': `${site.url}/#website` } },
      { '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.label, item: new URL(item.href, site.url).href })) },
      ...(!collection ? [{ '@type': 'Service', '@id': `${url}#service`, name: title, description, url, provider: { '@id': `${site.url}/#organization` } }] : []),
      ...(faqs.length ? [{ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) }] : []),
    ],
  };
}
