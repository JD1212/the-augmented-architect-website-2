import Link from 'next/link';
import { industries } from '@/content/solutions/industries';
import { platforms, featuredPlatformSlugs } from '@/content/solutions/platforms';
import { industryHref, platformHref } from '@/content/solutions/navigation';
import styles from './footer-solutions.module.css';

export function FooterSolutions() {
  return <div className={styles.groups}>
    <nav aria-labelledby="footer-industries"><h2 id="footer-industries">Industries</h2><ul><li><Link href="/industries">All Industry Solutions</Link></li>{industries.map(industry => <li key={industry.slug}><Link href={industryHref(industry.slug)}>{industry.name}</Link></li>)}</ul></nav>
    <nav aria-labelledby="footer-integrations"><h2 id="footer-integrations">Platforms & Integrations</h2><ul>{featuredPlatformSlugs.map(slug => <li key={slug}><Link href={platformHref(slug)}>{platforms.find(platform => platform.slug === slug)!.name}</Link></li>)}<li><Link href="/integrations">View All Integrations</Link></li></ul></nav>
  </div>;
}
