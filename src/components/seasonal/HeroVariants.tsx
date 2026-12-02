import Image from 'next/image';
import type { SeasonalPageData } from '@/data/seasonal-pages';
import styles from './SeasonalPage.module.css';

function Hero({ page }: { page: SeasonalPageData }) {
  const hero = page.layout.hero;
  const facts = hero.facts && <div className={styles.facts}>{hero.facts.map(fact => <div key={fact.label}><small>{fact.label}</small><b>{fact.value}</b></div>)}</div>;
  const text = <div className={styles.heroText}>
    <p className={styles.crumb}><a href={page.townPath}>{page.town}, Utah</a> · {hero.label}</p>
    <h1>{page.heading}</h1>
    <p className={styles.dek}>{hero.dek}</p>
    {hero.variant !== 'full' && facts}
    <div className={styles.actions}><a className={styles.button} href={hero.primary.href}>{hero.primary.label}</a>{hero.secondary && <a className={styles.link} href={hero.secondary.href}>{hero.secondary.label}</a>}</div>
  </div>;
  const photos = <div className={styles.heroPhotos}>{hero.images.map((src, i) => <div className={styles.photo} key={src}><Image src={src} alt={i === 0 ? hero.alt : ''} fill priority sizes={hero.variant === 'full' ? '100vw' : '(max-width: 700px) 100vw, 50vw'} /></div>)}{hero.caption && <p className={styles.caption}>{hero.caption}</p>}</div>;
  return <header className={`${styles.hero} ${styles[hero.variant]} ${hero.variant === 'inset' ? 'rs-ink-band' : ''}`}>
    {hero.variant === 'full' ? <>{photos}<div className={`${styles.container} ${styles.fullPanel}`}>{text}{facts}</div></> : <div className={`${styles.container} ${styles.heroGrid}`}>{text}{photos}</div>}
  </header>;
}
export const HeroCollage = Hero;
export const HeroInset = Hero;
export const HeroSplit = Hero;
export const HeroFull = Hero;
