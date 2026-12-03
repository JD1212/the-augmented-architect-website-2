import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { loadScoutModule as load } from './helpers/scout-loader.mjs';

test('shared desktop/mobile/footer navigation removes Contact and retains the consultation action', () => {
  const { site } = load('src/content/site.ts');
  assert(!site.navigation.some(link => link.href === '/contact' || link.label === 'Contact'));
  assert.equal(site.consultation.href, '/book');
  assert.equal(site.consultation.label, 'Book a Consultation');
  assert(!Object.hasOwn(site.pages, 'contact'));
  assert(!existsSync('src/app/contact/page.tsx'));
  assert(readFileSync('src/components/header.tsx', 'utf8').includes('site.navigation.map'));
  assert(readFileSync('src/components/footer.tsx', 'utf8').includes('site.navigation.map'));
  assert(readFileSync('src/app/privacy/page.tsx', 'utf8').includes('href={site.consultation.href}'));
});

test('legacy Contact requests redirect permanently and only consultation appears in the sitemap', async () => {
  const config = load('next.config.ts').default;
  const redirects = await config.redirects();
  assert(redirects.some(rule => rule.source === '/contact' && rule.destination === '/book' && rule.permanent === true));
  const entries = await load('src/app/sitemap.ts', { 'next/server': { connection: async () => {} }, '@/content/articles': { articles: [] }, '@/lib/published-articles': { publishedArticles: async () => [] } }).default();
  assert(!entries.some(entry => new URL(entry.url).pathname === '/contact'));
  assert.equal(entries.filter(entry => new URL(entry.url).pathname === '/book').length, 1);
});
