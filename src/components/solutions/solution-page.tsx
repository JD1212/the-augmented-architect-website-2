import Link from 'next/link';
import type { Industry, Platform, ContentSection } from '@/content/solutions/types';
import { platforms } from '@/content/solutions/platforms';
import { industries } from '@/content/solutions/industries';
import { industryHref, platformHref } from '@/content/solutions/navigation';
import { site } from '@/content/site';
import { serializeStructuredData } from '@/lib/site-seo';
import { solutionStructuredData, type BreadcrumbItem } from '@/lib/solutions-seo';
import { Arrow } from '@/components/icon';
import { ConnectedBusiness } from './connected-business';
import styles from './solutions.module.css';

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return <nav className={styles.breadcrumbs} aria-label="Breadcrumb"><ol>{items.map((item, i) => <li key={item.href}>{i < items.length - 1 ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>)}</ol></nav>;
}

export function ConsultationLink() {
  return <Link className="button" href={site.consultation.href}>{site.consultation.label}<Arrow /></Link>;
}

function SectionCopy({ section }: { section: ContentSection }) {
  return <><h2>{section.title}</h2><p>{section.text}</p></>;
}

export function ServiceLinks() {
  return <div className={styles.serviceLinks} aria-label="Related services"><Link href="/ai-solutions">AI Solutions<Arrow /></Link><Link href="/custom-applications">Custom Application Development<Arrow /></Link><Link href="/salesforce">Salesforce Services<Arrow /></Link></div>;
}

export function ClosingConsultation() {
  return <section className="consultation-section section" aria-labelledby="solution-consultation"><div className="container consultation-inner"><div><p className="eyebrow">A PRACTICAL FIRST CONVERSATION</p><h2 id="solution-consultation">Let’s talk about connecting your business.</h2><p>Bring one disconnected workflow or a business question you cannot answer today. We’ll discuss the systems involved and a sensible place to start.</p></div><div className="consultation-action"><ConsultationLink /><span>No need to replace what already works.</span></div></div></section>;
}

export function IndustryPage({ industry }: { industry: Industry }) {
  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Industries', href: '/industries' }, { label: industry.name, href: industryHref(industry.slug) }];
  return <main id="main" className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(solutionStructuredData(industry.title, industry.description, industryHref(industry.slug), breadcrumbs, industry.faqs)) }} />
    <section className={`service-hero ${styles.hero}`}><div className="container"><Breadcrumbs items={breadcrumbs} /><div className={styles.heroGrid}><div><p className="eyebrow">CONNECTED SYSTEMS / {industry.name}</p><h1>{industry.title}</h1><p className={styles.intro}>{industry.intro}</p><ConsultationLink /></div><ConnectedBusiness applications={industry.platforms.slice(0, 5)} /></div></div></section>
    <section className={`section ${styles.problem}`}><div className={`container ${styles.split}`}><p className="eyebrow">THE BUSINESS PROBLEM</p><div><SectionCopy section={industry.problem} /></div></div></section>
    <section className={`section ${styles.tinted}`} aria-labelledby="existing-software"><div className="container"><div className={styles.heading}><p className="eyebrow">CONNECT YOUR EXISTING SOFTWARE</p><h2 id="existing-software">Useful tools. Shared business context.</h2><p>{industry.platformContext}</p></div><ul className={styles.platforms}>{industry.platforms.map(name => {
      const platform = platforms.find(item => item.name === name);
      return <li key={name}>{platform ? <Link href={platformHref(platform.slug)}>{name}<Arrow /></Link> : <span>{name}</span>}</li>;
    })}</ul><p className={styles.note}>These are platforms we can assess, not a list of prebuilt connections or partnerships. Implementation depends on supported interfaces, licensing and your authorization.</p></div></section>
    <section className="section" aria-labelledby="industry-opportunities"><div className="container"><div className={styles.heading}><p className="eyebrow">PRACTICAL OPPORTUNITIES</p><h2 id="industry-opportunities">Connect the decisions that move work forward.</h2></div><div className={styles.cards}>{industry.opportunities.map((item, i) => <article key={item.title}><span className={styles.number}>0{i + 1}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div></section>
    <section className={`section ${styles.tinted}`}><div className={`container ${styles.split}`}><div><p className="eyebrow">CUSTOM APPLICATION DEVELOPMENT</p><SectionCopy section={industry.applications} /><Link className="text-link" href="/custom-applications">Explore custom business applications <Arrow /></Link></div><div className={styles.reporting}><p className="eyebrow">CROSS-SYSTEM REPORTING</p><SectionCopy section={industry.reporting} /></div></div></section>
    <section className={`section ${styles.dark}`} aria-labelledby="industry-ai"><div className={`container ${styles.split}`}><div><p className="eyebrow">AI THAT WORKS ACROSS YOUR BUSINESS</p><h2 id="industry-ai">Ask better questions of connected information.</h2><p>With the right integrations and permissions, AI can help investigate questions like these. Answers should point to current source records and explain missing information. Any action requires separately authorized capabilities and appropriate human oversight.</p><Link className="text-link" href="/ai-solutions">Our approach to AI solutions <Arrow /></Link></div><ul className={styles.questions}>{industry.questions.map(question => <li key={question}>{question}</li>)}</ul></div></section>
    <section className="section"><div className={`container ${styles.split}`}><div><p className="eyebrow">WHY THE AUGMENTED ARCHITECT</p><h2>Business understanding. Hands-on engineering.</h2></div><div><p>{industry.expertise}</p><p>We connect software engineering, business process consulting, CRM architecture and custom application development. Systems integration, workflow automation and AI agents are supported by security, governance and maintainable boundaries.</p><ServiceLinks /></div></div></section>
    <section className={`section ${styles.tinted}`} aria-labelledby="industry-faq"><div className={`container ${styles.split}`}><div><p className="eyebrow">QUESTIONS BEFORE YOU START</p><h2 id="industry-faq">A clearer scope starts here.</h2></div><div className={styles.faqs}>{industry.faqs.map(faq => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></div></section>
    <ClosingConsultation />
  </main>;
}

export function PlatformPage({ platform }: { platform: Platform }) {
  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Integrations', href: '/integrations' }, { label: platform.name, href: platformHref(platform.slug) }];
  return <main id="main" className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(solutionStructuredData(platform.title, platform.description, platformHref(platform.slug), breadcrumbs)) }} />
    <section className={`service-hero ${styles.hero}`}><div className="container"><Breadcrumbs items={breadcrumbs} /><div className={styles.heroGrid}><div><p className="eyebrow">PLATFORMS & INTEGRATIONS / {platform.name}</p><h1>{platform.title}</h1><p className={styles.intro}>{platform.overview}</p><ConsultationLink /></div><ConnectedBusiness applications={[platform.name, 'CRM', 'Accounting', 'Operations', 'Documents'].filter((name, i, all) => all.indexOf(name) === i)} /></div></div></section>
    <section className="section"><div className={`container ${styles.split}`}><p className="eyebrow">THE INTEGRATION PROBLEM</p><div><SectionCopy section={platform.problem} /></div></div></section>
    <section className={`section ${styles.tinted}`} aria-labelledby="integration-opportunities"><div className="container"><div className={styles.heading}><p className="eyebrow">POTENTIAL CONNECTIONS</p><h2 id="integration-opportunities">Design the handoff, not just the connection.</h2></div><div className={styles.cards}>{platform.opportunities.map((item, i) => <article key={item.title}><span className={styles.number}>0{i + 1}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div><aside className={styles.documentation}><h3>Supported access comes first.</h3><p>{platform.documentation.note}</p><a href={platform.documentation.href} target="_blank" rel="noopener noreferrer">{platform.documentation.label} <span aria-hidden="true">↗</span></a><p className={styles.note}>Proposed consulting and development work is subject to API availability, licensing and customer authorization. Brand names identify the products discussed; no certification, reseller status or vendor partnership is implied.</p></aside></div></section>
    <section className="section"><div className={`container ${styles.split}`}><div><p className="eyebrow">CUSTOM APPLICATIONS</p><SectionCopy section={platform.applications} /></div><div className={styles.reporting}><p className="eyebrow">CROSS-PLATFORM REPORTING</p><SectionCopy section={platform.reporting} /></div></div></section>
    <section className={`section ${styles.dark}`}><div className={`container ${styles.split}`}><p className="eyebrow">GOVERNED AI CAPABILITIES</p><div><SectionCopy section={platform.ai} /><p>Begin with the minimum useful information. Verify sources and permissions before extending an assistant’s responsibilities, and keep consequential actions under explicit control.</p></div></div></section>
    <section className="section" aria-labelledby="relevant-industries"><div className="container"><div className={styles.heading}><p className="eyebrow">BUSINESS CONTEXT MATTERS</p><h2 id="relevant-industries">Explore the industry workflow.</h2></div><div className={styles.linkGrid}>{platform.industries.map(slug => {
      const industry = industries.find(item => item.slug === slug)!;
      return <Link key={slug} href={industryHref(slug)}><h3>{industry.name}</h3><p>{industry.description}</p><span>Explore industry solutions <Arrow /></span></Link>;
    })}</div><ServiceLinks /></div></section>
    <ClosingConsultation />
  </main>;
}
