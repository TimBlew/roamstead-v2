import Image from 'next/image';
import { getProperty } from '@/data/properties';
import copy from '@/data/admin-copy.json';
import type { SeasonalLayout } from '@/data/seasonal-layouts';
import { seasonalHomeName } from '@/lib/seasonal-items';
import styles from './SeasonalPage.module.css';
function Homes({ data }: { data: SeasonalLayout['homes'] }) {
  return <section id="homes" className={`${styles.section} ${data.variant === 'pair' ? styles.sand : ''}`}><div className={styles.container}><h2>{data.heading}</h2>{data.sub && <p className={styles.sub}>{data.sub}</p>}<div className={`${styles.homes} ${styles[data.variant]} ${data.cards.length === 1 ? styles.single : ''}`}>
    {data.cards.map(card => {
      const property = getProperty(card.slug)!;
      const stats = property.stats.slice(0, 3).map(stat => stat.label === 'Sleeps' ? `Sleeps ${stat.value}` : stat.label === 'Layout' ? stat.value : `${stat.value} ${stat.label}`).join(' · ');
      return <article className={styles.home} key={card.slug}><div className={styles.photo}><Image src={card.image} alt={seasonalHomeName(card.slug)} fill sizes="(max-width: 700px) 100vw, 50vw" /></div><div className={styles.homeBody}><p className={styles.homeLabel}>{card.label}</p><h3>{seasonalHomeName(card.slug)}</h3><p>{copy.hooks[card.slug as keyof typeof copy.hooks]}</p><p className={styles.stats}>{stats}</p><p>{card.fact}</p><div className={styles.actions}><a className={styles.button} href={card.button.href}>{card.button.label}</a><a className={styles.link} href={`/properties/${card.slug}`}>See the home</a></div></div></article>;
    })}
  </div></div></section>;
}
export const HomesPair = Homes;
export const HomesLead = Homes;
export const HomesCompare = Homes;
