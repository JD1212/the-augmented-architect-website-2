import test from 'node:test';
import assert from 'node:assert/strict';
import { loadScoutModule as load } from './helpers/scout-loader.mjs';

const { industries, industryBySlug } = load('src/content/solutions/industries.ts');
const { platforms, platformBySlug, featuredPlatformSlugs } = load('src/content/solutions/platforms.ts');
const { solutionPages, industryHref, platformHref } = load('src/content/solutions/navigation.ts');
const { solutionAnalyticsPages } = load('src/content/solutions/analytics-pages.ts');
const { solutionStructuredData } = load('src/lib/solutions-seo.ts');
const { createPageMetadata } = load('src/lib/metadata.ts');
const { site } = load('src/content/site.ts');

test('all 28 requested pages have unique paths, titles and descriptions; unknown slugs are not matched', () => {
  assert.equal(industries.length, 10);
  assert.equal(platforms.length, 16);
  assert.equal(solutionPages.length, 28);
  assert.equal(new Set(solutionPages.map(page => page.href)).size, 28);
  for (const field of ['title', 'description']) assert.equal(new Set([...industries, ...platforms].map(page => page[field])).size, 26);
  assert.equal(industryBySlug('unknown'), undefined);
  assert.equal(platformBySlug('toString'), undefined);
  for (const page of [...industries, ...platforms]) {
    assert.match(page.slug, /^[a-z]+(?:-[a-z]+)*$/);
    assert(page.description.length >= 100 && page.description.length < 220);
    const path = 'faqs' in page ? industryHref(page.slug) : platformHref(page.slug);
    const metadata = createPageMetadata(page, path);
    assert.equal(metadata.alternates.canonical, path);
    assert.equal(metadata.openGraph.url, path);
    assert(metadata.openGraph.images[0].alt);
  }
});

test('industry content is substantial and distinct, with 5–7 useful questions and 4–6 FAQs', () => {
  for (const industry of industries) {
    assert(industry.questions.length >= 5 && industry.questions.length <= 7);
    assert(industry.faqs.length >= 4 && industry.faqs.length <= 6);
    assert.equal(new Set(industry.questions).size, industry.questions.length);
    const body = [industry.intro, industry.problem.text, industry.platformContext, ...industry.opportunities.map(item => item.text), industry.applications.text, industry.reporting.text, industry.expertise, ...industry.faqs.map(item => item.answer)].join(' ');
    assert(body.split(/\s+/).length > 350, industry.slug);
    assert(industry.platforms.length >= 5);
    for (const other of industries.filter(item => item !== industry)) {
      assert.notEqual(industry.problem.text, other.problem.text);
      assert.notEqual(industry.applications.text, other.applications.text);
      assert.notEqual(industry.reporting.text, other.reporting.text);
    }
  }
});

test('platform pages have official sources and valid industry relationships; every platform is discoverable from industry pages', () => {
  for (const platform of platforms) {
    assert.equal(new URL(platform.documentation.href).protocol, 'https:');
    assert(platform.documentation.note.length > 100);
    for (const slug of platform.industries) assert(industryBySlug(slug), slug);
    assert(industries.some(industry => industry.platforms.includes(platform.name)), platform.name);
    assert(platform.opportunities.length >= 2);
    assert(platform.applications.text && platform.ai.text && platform.reporting.text);
  }
  assert.equal(featuredPlatformSlugs.length, 8);
  assert(featuredPlatformSlugs.every(slug => platformBySlug(slug)));
  assert.match(platformBySlug('buildertrend').documentation.note, /does not establish unrestricted API access/);
  assert.match(platformBySlug('litify').documentation.note, /not a public endpoint specification/);
});

test('structured data agrees with visible FAQ text and describes services without fabricated ratings or product connections', () => {
  for (const industry of industries) {
    const path = industryHref(industry.slug);
    const crumbs = [{ label: 'Home', href: '/' }, { label: 'Industries', href: '/industries' }, { label: industry.name, href: path }];
    const data = solutionStructuredData(industry.title, industry.description, path, crumbs, industry.faqs);
    const graph = data['@graph'];
    assert.equal(graph.find(item => item['@type'] === 'Service').provider['@id'], `${site.url}/#organization`);
    assert.deepEqual(graph.find(item => item['@type'] === 'FAQPage').mainEntity.map(item => item.acceptedAnswer.text), industry.faqs.map(faq => faq.answer));
    assert.deepEqual(graph.find(item => item['@type'] === 'BreadcrumbList').itemListElement.map(item => item.position), [1, 2, 3]);
    assert(!/aggregateRating|reviewCount|priceCurrency/.test(JSON.stringify(data)));
  }
});

test('all new pages participate in existing consent-aware analytics and sitemap without changing primary navigation', async () => {
  assert.deepEqual(Object.keys(solutionAnalyticsPages).sort(), solutionPages.map(page => page.href).sort());
  for (const page of solutionPages) assert.equal(solutionAnalyticsPages[page.href], page.title);
  const { publicPages } = load('src/lib/analytics.ts');
  assert(solutionPages.every(page => publicPages[page.href] === page.title));
  const entries = await load('src/app/sitemap.ts', { 'next/server': { connection: async () => {} }, '@/content/articles': { articles: [] }, '@/lib/published-articles': { publishedArticles: async () => [] } }).default();
  for (const page of solutionPages) assert.equal(entries.filter(item => item.url === site.url + page.href).length, 1);
  assert(!site.navigation.some(item => /^\/(industries|integrations)/.test(item.href)));
  assert.equal(site.consultation.href, '/book');
});
