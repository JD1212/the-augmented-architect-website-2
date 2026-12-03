import Link from 'next/link';
import { industries } from '@/content/solutions/industries';
import { platforms } from '@/content/solutions/platforms';
import { industryHref, platformHref } from '@/content/solutions/navigation';
import { serializeStructuredData } from '@/lib/site-seo';
import { solutionStructuredData } from '@/lib/solutions-seo';
import { Arrow } from '@/components/icon';
import { Breadcrumbs, ClosingConsultation, ConsultationLink, ServiceLinks } from './solution-page';
import { ConnectedBusiness } from './connected-business';
import styles from './solutions.module.css';

export const industryOverview = { title: 'Industry Solutions', description: 'Industry-specific software integration, custom applications and governed AI. Connect operations, customer relationships and financial information around your business.' };
export const integrationOverview = { title: 'Platforms & Integrations', description: 'Connect CRM, accounting, marketing and operations without replacing what works. Independent integration consulting, custom development and business intelligence.' };

export function SolutionOverview({ kind }: { kind: 'industries' | 'integrations' }) {
  const isIndustry = kind === 'industries';
  const content = isIndustry ? industryOverview : integrationOverview;
  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: content.title, href: `/${kind}` }];
  const entries = isIndustry
    ? industries.map(item => ({ name: item.name, description: item.description, href: industryHref(item.slug) }))
    : platforms.map(item => ({ name: item.name, description: item.description, href: platformHref(item.slug) }));
  return <main id="main" className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(solutionStructuredData(content.title, content.description, `/${kind}`, breadcrumbs, [], true)) }} />
    <section className={`service-hero ${styles.hero}`}><div className="container"><Breadcrumbs items={breadcrumbs} /><div className={styles.heroGrid}><div><p className="eyebrow">{isIndustry ? 'INDUSTRY SOLUTIONS' : 'PLATFORMS & INTEGRATIONS'}</p><h1>{isIndustry ? 'Your industry. Your systems. One connected business.' : 'Connect Your Business Applications. Unlock Your Business Intelligence.'}</h1><p className={styles.intro}>{isIndustry ? 'The gaps between applications look different in every business. We connect the software, workflows and information that matter in your industry, then build useful reporting, custom applications and governed AI around them.' : 'You do not necessarily need a new CRM or accounting platform to benefit from modern applications and AI. Keep the software that works for you. We’ll help make it work together.'}</p><ConsultationLink /></div><ConnectedBusiness applications={['CRM', 'Accounting', 'Marketing', 'Operations', 'Documents']} /></div></div></section>
    <section className="section"><div className={`container ${styles.split}`}><div><p className="eyebrow">A CONNECTED BUSINESS ARCHITECTURE</p><h2>Start with the business question.</h2></div><div><p>{isIndustry ? 'Which completed jobs have not been billed? Which client engagements are over capacity? Which matters need financial review? A useful solution begins with the decision your team needs to make, then connects the records required to support it.' : 'A reliable integration needs more than moving fields between tools. We establish record ownership, shared identifiers, dependable data flows and visible failure handling. Custom functionality and automation should make the operating process clearer, not add another hidden dependency.'}</p><p>We assess existing capabilities first, connect supported interfaces and build only what the business needs. Shared business context supports cross-system reporting and AI access with explicit identity, permissions and human oversight.</p><ServiceLinks /></div></div></section>
    <section className={`section ${styles.tinted}`} aria-labelledby="solution-directory"><div className="container"><div className={styles.heading}><p className="eyebrow">{isIndustry ? 'EXPLORE YOUR INDUSTRY' : 'EXPLORE YOUR PLATFORMS'}</p><h2 id="solution-directory">{isIndustry ? 'Practical work. Industry-specific context.' : 'Build around the tools you already use.'}</h2><p>{isIndustry ? 'Explore real operational problems, relevant platforms and focused development possibilities.' : 'These pages describe proposed consulting and development capabilities, not installed connectors. Access, licensing and customer authorization determine what is possible.'}</p></div><div className={styles.linkGrid}>{entries.map(item => <Link key={item.href} href={item.href}><h3>{item.name}</h3><p>{item.description}</p><span>Explore {isIndustry ? 'solutions' : 'integration opportunities'} <Arrow /></span></Link>)}</div><p className={styles.directoryLink}><Link className="text-link" href={isIndustry ? '/integrations' : '/industries'}>{isIndustry ? 'Explore all platforms & integrations' : 'Explore industry solutions'} <Arrow /></Link></p></div></section>
    <ClosingConsultation />
  </main>;
}
