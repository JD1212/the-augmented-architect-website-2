// Read-only local browser checks. No booking submission, Scout conversation, model or provider requests.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadScoutModule as load } from './helpers/scout-loader.mjs';

const origin = process.argv[2] ?? 'http://127.0.0.1:3222';
const hostname = new URL(origin).hostname;
const local = ['127.0.0.1', 'localhost'].includes(hostname);
const websiteHost = ['theaugmentedarchitect.com', 'www.theaugmentedarchitect.com'].includes(hostname) || hostname.startsWith('the-augmented-architect-website-2-') && hostname.endsWith('.vercel.app');
assert(local || process.argv.includes('--deployed') && websiteHost, 'Only local or explicitly selected website deployments may be checked');
const { solutionPages } = load('src/content/solutions/navigation.ts');
const { industries } = load('src/content/solutions/industries.ts');
const { site } = load('src/content/site.ts');
const browserPages = process.argv.includes('--smoke') ? solutionPages.filter(page => ['/industries', '/industries/roofing', '/integrations'].includes(page.href)) : solutionPages;
const out = join(tmpdir(), 'aa-solutions', String(Date.now()));
await mkdir(out, { recursive: true });
const candidates = [process.env.CHROME_BIN, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
for (const root of [join(homedir(), 'Library/Caches/ms-playwright'), join(homedir(), '.cache/ms-playwright')]) {
  if (existsSync(root)) for (const dir of readdirSync(root)) {
    candidates.push(join(root, dir, 'chrome-headless-shell-mac-arm64/chrome-headless-shell'));
    candidates.push(join(root, dir, 'chrome-mac/headless_shell'));
  }
}
const chrome = candidates.find(path => path && existsSync(path));
assert(chrome, 'A local Chromium browser is required');
const browser = spawn(chrome, ['--headless', '--no-sandbox', '--remote-debugging-port=19835', `--user-data-dir=${out}/profile`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const checks = [], errors = [];
let ws;
function check(ok, message) { assert(ok, message); checks.push(message); }
try {
  let targets;
  for (let i = 0; i < 100; i++) {
    try { targets = await (await fetch('http://127.0.0.1:19835/json')).json(); if (targets.length) break; } catch {}
    await sleep(100);
  }
  assert(targets?.length, 'Browser must start');
  ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let seq = 0, loaded;
  const pending = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  ws.onmessage = event => {
    const packet = JSON.parse(event.data);
    if (packet.id) {
      const item = pending.get(packet.id); pending.delete(packet.id);
      if (packet.error) item.reject(Error(JSON.stringify(packet.error))); else item.resolve(packet.result);
    }
    if (packet.method === 'Runtime.exceptionThrown') errors.push(packet.params.exceptionDetails.text);
    if (packet.method === 'Page.loadEventFired') loaded?.();
  };
  const ev = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const until = async expression => {
    for (let i = 0; i < 200; i++) { if (await ev(expression)) return; await sleep(100); }
    throw Error('Timeout: ' + expression);
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['*/api/scout*', '*/api/booking*', '*google-analytics.com*', '*googletagmanager.com*'] });
  const navigate = async path => {
    let timer;
    const ready = new Promise((resolve, reject) => { loaded = resolve; timer = setTimeout(() => reject(Error('Page load timeout: ' + path)), 30000); });
    await send('Page.navigate', { url: origin + path });
    try { await ready; } finally { clearTimeout(timer); loaded = undefined; }
    await until(`!!document.documentElement && location.pathname===${JSON.stringify(path)} && document.readyState==='complete' && !!document.querySelector('main h1')`);
    await sleep(150);
  };
  const sitemap = await (await fetch(origin + '/sitemap.xml')).text();
  const legacyContact = await fetch(origin + '/contact?utm_source=contact-check', { redirect: 'manual' });
  check(legacyContact.status === 308, 'Contact redirects permanently');
  const contactTarget = new URL(legacyContact.headers.get('location'), origin);
  check(contactTarget.pathname === '/book' && contactTarget.searchParams.get('utm_source') === 'contact-check', 'Contact redirect retains consultation destination and query');
  check(!sitemap.includes('/contact</loc>'), 'Contact excluded from sitemap');
  for (const page of solutionPages) {
    const response = await fetch(origin + page.href);
    const html = await response.text();
    check(response.ok, 'HTTP 200 ' + page.href);
    check((html.match(/<h1(?:\s|>)/g) ?? []).length === 1, 'One server-rendered H1 ' + page.href);
    check(html.includes('application/ld+json') && html.includes('BreadcrumbList'), 'Server-rendered structured data ' + page.href);
    check(html.includes('Book a Consultation'), 'Consultation fallback link ' + page.href);
    check(sitemap.includes(site.url + page.href + '</loc>'), 'Canonical sitemap entry ' + page.href);
  }
  const allInternal = new Set();
  for (const width of [1440, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 600 });
    for (const page of browserPages) {
      console.log('Checking ' + page.href + ' @' + width);
      await navigate(page.href);
      let data;
      for (let attempt = 0; attempt < 100 && !data; attempt++) {
        data = await ev(`(() => {
        const root=document.documentElement, heading=document.querySelector('main h1');
        if(!root || !heading) return null;
        return ({
        canonical:document.querySelector('link[rel="canonical"]')?.href,
        title:document.title,
        description:document.querySelector('meta[name="description"]')?.content,
        og:document.querySelector('meta[property="og:url"]')?.content,
        overflow:root.scrollWidth>innerWidth+1,
        headingColor:getComputedStyle(heading).color,
        internal:[...document.querySelectorAll('main a, footer a')].map(a=>new URL(a.href)).filter(u=>u.origin===location.origin).map(u=>u.pathname),
        schema:[...document.querySelectorAll('main script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)),
        primary:[...document.querySelectorAll('header nav a')].map(a=>new URL(a.href).pathname)
      });})()`);
        if (!data) await sleep(100);
      }
      assert(data, 'Stable rendered document ' + page.href);
      check(data.canonical === site.url + page.href, 'Canonical ' + page.href + ' @' + width);
      check(data.title.includes(page.title), 'Unique title ' + page.href + ' @' + width);
      check(data.description?.length > 80 && data.og === data.canonical, 'Description/Open Graph ' + page.href + ' @' + width);
      check(!data.overflow, 'No horizontal overflow ' + page.href + ' @' + width);
      check(data.headingColor !== 'rgb(255, 255, 255)', 'Readable heading ' + page.href + ' @' + width);
      check(data.schema[0]['@graph'].some(item => item['@type'] === 'BreadcrumbList'), 'Valid JSON-LD ' + page.href + ' @' + width);
      check(!data.primary.some(path => path.startsWith('/industries') || path.startsWith('/integrations')), 'Primary navigation unchanged ' + page.href + ' @' + width);
      check(!data.internal.includes('/contact'), 'No Contact link in article or footer ' + page.href + ' @' + width);
      data.internal.forEach(path => allInternal.add(path));
      if (['/industries/roofing', '/integrations', '/integrations/buildertrend'].includes(page.href)) {
        await writeFile(`${out}/${page.href.replaceAll('/', '_')}-${width}.png`, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      }
    }
    await navigate('/industries/roofing');
    if (width < 600) {
      await ev(`document.querySelector('.menu-toggle').click()`);
      check(await ev(`document.querySelector('#main-navigation').classList.contains('is-open') && !document.querySelector('#main-navigation a[href="/contact"]') && !!document.querySelector('#main-navigation a[href="/book"]')`), 'Mobile menu retains consultation without Contact');
      await ev(`document.querySelector('.menu-toggle').click()`);
    }
    try { await until(`!!document.querySelector('button[aria-label*="Scout"]')`); }
    catch (error) { console.log(JSON.stringify({ errors, page: await ev(`({href:location.href,ready:document.readyState,buttons:[...document.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')||b.textContent),scripts:[...document.scripts].map(s=>s.src).filter(Boolean)})`) })); throw error; }
    await ev(`document.querySelector('main a[href="/book"]').click()`);
    await until(`!!document.querySelector('#scout-panel[open]')`);
    check(await ev(`location.pathname==='/industries/roofing'`), 'Consultation opens in-place Scout @' + width);
    check(await ev(`!!document.querySelector('#scout-panel[open] button')`), 'Consultation dialog has controls @' + width);
    await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`);
    await navigate('/industries/legal');
    const question = industries.find(item => item.slug === 'legal').faqs[0].question;
    check(await ev(`(() => {const s=[...document.querySelectorAll('summary')].find(s=>s.textContent===${JSON.stringify(question)});s.focus();s.click();return s.parentElement.open&&s.parentElement.textContent.includes('complex Salesforce');})()`), 'Accessible FAQ interaction @' + width);
  }
  for (const path of allInternal) {
    const response = await fetch(origin + path);
    check(response.ok, 'Internal destination resolves ' + path);
  }
  for (const path of ['/industries/not-a-real-industry', '/integrations/not-a-real-platform']) {
    const response = await fetch(origin + path); const html = await response.text();
    check(response.status === 404 || (html.includes('noindex') && html.includes('404')), 'Unknown slug is not indexable ' + path);
  }
  check(errors.length === 0, 'No browser runtime exceptions');
  await writeFile(out + '/results.json', JSON.stringify({ checks, errors }, null, 2));
  console.log(JSON.stringify({ passed: checks.length, screenshots: out, errors }));
} finally { ws?.close(); browser.kill('SIGTERM'); }
