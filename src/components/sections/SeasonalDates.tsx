import { SEASONAL_CONTENT_ENABLED } from "@/lib/feature-flags";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { SeasonalItem } from "@/data/seasonal-items";
import { getSeasonalModule, seasonalHomeName } from "@/lib/seasonal-items";
import { SeasonalCardLink } from "@/components/seasonal/SeasonalCardLink";
import styles from "./SeasonalDates.module.css";

const accents = { stone: "#D8CCC4", sage: "#B6C5B9", sageDeep: "#9BB1A1", cream: "#FFFCFB" };

function Card({ item, featured = false, upcoming = false }: { item: SeasonalItem; featured?: boolean; upcoming?: boolean }) {
  return (
    <SeasonalCardLink path={item.path} placement={featured ? "home_featured" : "home_list"}
      className={`${styles.card} ${featured ? styles.featured : styles.row}`}
      style={{ "--accent": accents[item.accent] } as CSSProperties}>
      <div className={styles.photo}>
        <Image src={item.image} alt={item.imageAlt} fill sizes={featured ? "(min-width: 1440px) 775px, (min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 152px, 104px"} className={styles.image} />
        {featured && upcoming && <span className={styles.chip}>Coming up next</span>}
      </div>
      <div className={styles.content}>
        <p className={styles.when}>{item.whenLabel}<span className="rs-band-secondary">{item.town}</span></p>
        <h3>{item.title}</h3>
        <p className={`${styles.line} rs-band-body`}>{item.line}</p>
        <p className={`${styles.fits} rs-band-secondary`}>Fits: <span>{item.homes.map(seasonalHomeName).join(" · ")}</span></p>
        <div className={styles.action}><span className={styles.cta}>{item.ctaLabel}{" →"}</span></div>
      </div>
    </SeasonalCardLink>
  );
}

export function SeasonalDates() {
  if (!SEASONAL_CONTENT_ENABLED) return null;
  const { featured, featuredIsUpcoming, others } = getSeasonalModule(new Date());
  if (!featured) return null;
  return (
    <section className={`rs-ink-band ${styles.section}`} aria-labelledby="seasonal-dates-heading">
      <div className="mx-auto max-w-[1360px]">
        <div className={`${styles.columns} ${styles.header}`}>
          <div>
            <p className="rs-eyebrow">This winter</p>
            <h2 id="seasonal-dates-heading">Dates worth planning around</h2>
            <p className={`${styles.dek} rs-band-body`}>What's happening in Midway and Park City between now and late January, and which of our homes suits each one.</p>
          </div>
          <aside className={styles.note}>
            <p className="rs-eyebrow">Local note</p>
            <p>Canyons Village and Mountain Village are separate bases of Park City Mountain. On a holiday weekend, give yourself time to cross between them.</p>
          </aside>
        </div>
        <div className={`${styles.columns} ${styles.grid}`}>
          <Card item={featured} featured upcoming={featuredIsUpcoming} />
          <div className={styles.stack}>{others.map(item => <Card key={item.id} item={item} />)}</div>
        </div>
        <p className={`${styles.source} rs-band-source`}>Event dates come from each organizer and can change. Each page links the official source. Cards drop off after their dates pass.</p>
      </div>
    </section>
  );
}
