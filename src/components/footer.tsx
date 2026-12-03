import Link from 'next/link';
import { site } from '@/content/site';
import { experience } from '@/content/experience';
import { Brand } from './brand';
import { PrivacyPreferences } from './analytics/analytics-consent';
import { FooterSolutions } from './solutions/footer-solutions';
export function Footer() {
  return <footer className="site-footer"><div className="container"><div className="footer-main"><div><Link href="/" aria-label={site.accessibility.home}><Brand inverse /></Link><p>{experience.footer.description}</p></div><nav aria-label={experience.footer.navigationLabel}>{site.navigation.map(link => <Link href={link.href} key={link.href}>{link.label}</Link>)}<Link href={site.consultation.href}>{site.consultation.label}</Link><Link href="/privacy">Privacy</Link><PrivacyPreferences /><a href={site.signIn.href}>{site.signIn.label}</a></nav></div><FooterSolutions /><div className="footer-bottom"><span>{experience.footer.legal}</span><span>{experience.hero.detail}</span></div></div></footer>;
}
