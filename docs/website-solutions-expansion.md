# Industry and integration pages

The expansion adds `/industries` (ten industry pages) and `/integrations` (sixteen platform pages). It leaves the primary navigation, existing services, articles, Scout and booking implementation intact. Only the footer gains new navigation groups.

The final approved navigation correction removes Contact from the shared navigation and sitemap, replaces the Privacy page link with the existing consultation entry, and permanently redirects `/contact` to `/book`. The prominent consultation button and booking implementation remain intact.

Industry routes: `roofing`, `hvac`, `plumbing`, `electrical`, `construction`, `restoration`, `legal`, `accounting`, `property-management`, `professional-services` under `/industries/`.

Platform routes: `salesforce`, `jobnimbus`, `servicetitan`, `acculynx`, `jobber`, `housecall-pro`, `companycam`, `callrail`, `quickbooks`, `hubspot`, `zoho`, `litify`, `accounting-seed`, `clio`, `procore`, `buildertrend` under `/integrations/`.

## Where to edit

- `src/content/solutions/industries.ts`: industry-specific problems, opportunities, software lists, questions and FAQs.
- `src/content/solutions/platforms.ts`: platform-specific consulting scope, official documentation links and access caveats.
- `src/components/solutions/`: server-rendered page templates, architecture visual and scoped styles.
- `src/app/industries/` and `src/app/integrations/`: static route generation, metadata and unknown-slug handling.
- `src/lib/solutions-seo.ts`: breadcrumb, service, page and visible FAQ structured data.
- `src/content/solutions/analytics-pages.ts`: lightweight route/title allowlist for existing consent-aware analytics; tests check alignment with content.

No database, credentials, dependencies, paid APIs or background processes are added. Consultation links use `/book` and the existing Scout/booking flow. Content is rendered on the server and generated at build time. Production indexing follows the existing root metadata; Preview remains noindex by design.

## Vendor verification

Official vendor documentation was reviewed on December 3, 2026. Each platform page exposes its corresponding source link. These pages describe potential consulting work, not installed integrations or vendor affiliations.

- Salesforce REST API; JobNimbus API key/access-profile guidance; ServiceTitan V2 developer portal; AccuLynx getting-started guide.
- Jobber GraphQL/OAuth guide; Housecall Pro API overview; CompanyCam guidance directing new development to its current portal; CallRail API v3 reference.
- QuickBooks Online developer documentation (Desktop is a separate scope); HubSpot developer platform; Zoho CRM developer resources.
- Litify platform overview establishes its Salesforce foundation and ecosystem, **not** endpoint coverage. Accounting Seed support links establish access to vendor API resources; installed package services require customer-specific review.
- Clio API v4 documentation; Procore REST/application guidance; Buildertrend marketplace documentation. Buildertrend public material does **not** establish unrestricted API access; use supported integrations or confirm vendor-approved access.

Other industry software names are contextual examples, not technical integration promises. API coverage, licenses, rate limits, customer permissions and data handling must be assessed before any project commitment. No certification, reseller status, client result or prebuilt connector is claimed.

## Local verification

Run `node --test tests/solutions.test.mjs tests/analytics.test.mjs tests/seo-foundation.test.mjs tests/editorial.test.mjs tests/article-import.test.mjs tests/direct-publishing.test.mjs tests/booking.test.mjs tests/booking-entry.test.mjs`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

With a local build running, `node tests/solutions.browser.mjs http://127.0.0.1:3222` checks all 28 routes, canonical metadata, structured data, sitemap membership, links, desktop/mobile overflow and the consultation entry interaction. It uses a fresh headless browser, submits no booking and makes no model or paid-provider calls.

### Results (December 3, 2026)

- Focused and regression suite: **72 tests passed**, including article importing, direct publication safeguards, consent/analytics, SEO metadata and booking logic. Database/provider behavior in these tests is mocked.
- TypeScript passed. Full lint completed with zero errors and one existing warning in `tests/approach-tabs.browser.mjs`; expansion files lint cleanly.
- Clean local production-build browser suite: **639 checks passed**, covering all 28 routes at 1440px and 390px, server-rendered content, metadata, sitemap, internal destinations, FAQ interaction and the actual consultation-to-Scout opening. No booking was submitted or model executed.
- Production build **passed** in an isolated release checkout after installing the unchanged lockfile with `npm ci`. It compiled successfully, passed its TypeScript phase and generated all 72 static pages. The original checkout continued to encounter a local CSS-process port-permission error; no Next.js or build configuration workaround was introduced.
- The expansion changes the footer, sitemap and analytics registry. The separately approved Contact removal also changes the shared site content, Privacy consultation link, redirect configuration and removes the Contact page. No booking, Scout, database or independent Marketing Intelligence implementation is changed. Unrelated local work is excluded from the isolated release checkout.
