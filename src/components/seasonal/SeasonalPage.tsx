import { SEASONAL_CONTENT_ENABLED } from "@/lib/feature-flags";
import type { SeasonalPageData } from '@/data/seasonal-pages';
import { jsonLdString, seasonalPageJsonLd } from '@/lib/structured-data';
import { getRelatedSeasonalItems } from '@/lib/seasonal-items';
import { isSeasonalNoticeVisible } from '@/lib/seasonal-notice';
import { HeroCollage, HeroInset, HeroSplit, HeroFull } from './HeroVariants';
import { DayColumns, HolidayTimeline, EveningRhythm, WeekendItinerary } from './SignatureSections';
import { HomesPair, HomesLead, HomesCompare } from './HomesVariants';
import { SourceNote } from './SourceNote';
import { Faq } from './Faq';
import { SeasonalMiniCards } from './SeasonalMiniCards';
import styles from './SeasonalPage.module.css';

export function SeasonalPage({ page, now = new Date() }: { page: SeasonalPageData; now?: Date }) {
  if (!SEASONAL_CONTENT_ENABLED) return null;
  const { layout } = page;
  const Hero = { collage: HeroCollage, inset: HeroInset, split: HeroSplit, full: HeroFull }[layout.hero.variant];
  const Signature = { days: DayColumns, timeline: HolidayTimeline, evening: EveningRhythm, weekend: WeekendItinerary }[layout.signature.variant];
  const Homes = { pair: HomesPair, lead: HomesLead, compare: HomesCompare }[layout.homes.variant];
  // Preserve all existing non-affiliation statements and official links without the old calendars.
  const disclaimers = page.sections.flatMap(section => section.paragraphs ?? []).filter(text => text.includes('not affiliated'));
  const extraSources = page.sections.filter(section => section.sourceHref && !layout.signature.source?.links.some(link => link.href === section.sourceHref));
  return <article className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(seasonalPageJsonLd(page)) }} />
    <Hero page={page} />
    {layout.notice && isSeasonalNoticeVisible(layout.notice, now) && <div className={styles.container}><SourceNote text={layout.notice.text} links={[layout.notice.source]} /></div>}
    <Signature data={layout.signature} />
    {layout.between && layout.between.items.length > 0 && <section className={`${styles.section} ${layout.between.variant === 'quote' ? styles.sand : ''}`}><div className={styles.container}>
      <h2>{layout.between.heading}</h2><div className={`${styles.between} ${layout.between.variant === 'quote' ? styles.betweenQuote : ''}`}>{layout.between.items.map(item => <div key={item.body}>{item.heading && <h3>{item.heading}</h3>}<p>{item.body}</p></div>)}</div>
    </div></section>}
    <Homes data={layout.homes} />
    {(disclaimers.length > 0 || extraSources.length > 0 || layout.faq.length > 0) && <section className={`${styles.section} ${disclaimers.length === 0 && extraSources.length === 0 ? styles.faqOnly : ''}`}><div className={styles.container}>
      {page.path === '/park-city/snow-league' && <><h2>Good to know</h2><h3 className={styles.knowHeading}>Not our event</h3></>}
      {disclaimers.map(text => <p className={styles.disclaimer} key={text}>{text}</p>)}
      {extraSources.map(section => <SourceNote key={section.sourceHref} links={[{ href: section.sourceHref!, label: section.sourceLabel! }]} />)}
      <Faq items={layout.faq} />
    </div></section>}
    <div className={`${styles.section} ${styles.sand}`}><div className={styles.container}><SeasonalMiniCards items={getRelatedSeasonalItems({ now, excludePath: page.path, limit: 3 })} heading="More this winter" headingLevel="h2" columns={3} placement="seasonal" /></div></div>
  </article>;
}
