import Image from "next/image";
import { seasonalHomeName } from "@/lib/seasonal-items";
import type { SeasonalItem } from "@/data/seasonal-items";
import { SeasonalCardLink, type SeasonalCardPlacement } from "./SeasonalCardLink";
import styles from "./SeasonalMiniCards.module.css";

export function SeasonalMiniCards({ items, heading = "More this winter", headingLevel: Heading, columns, placement }: {
  items: SeasonalItem[];
  heading?: string;
  headingLevel: "h2" | "h3";
  columns: 1 | 2 | 3;
  placement: SeasonalCardPlacement;
}) {
  if (items.length === 0) return null;

  return (
    <section className={styles[placement]}>
      <Heading className={`${styles.heading} font-heading`}>{heading}</Heading>
      <div className={`${styles.grid} ${styles[`columns${columns}`]}`}>
        {items.map(item => (
          <SeasonalCardLink key={item.id} path={item.path} placement={placement} className={styles.card}>
            <div className={styles.photo}>
              <Image src={placement === "seasonal" && item.id === "midway-january" ? "/images/granary/dining.jpg" : item.image} alt={placement === "seasonal" && item.id === "midway-january" ? "" : item.imageAlt} width={96} height={96} sizes="96px" className={styles.image} />
            </div>
            <div className={styles.content}>
              <p className={styles.label}>{item.whenLabel} · {item.town}</p>
              <h3 className="font-heading">{item.title}</h3>
              <p className={styles.homes}>{item.homes.map(slug => seasonalHomeName(slug)).join(" · ")}</p>
            </div>
          </SeasonalCardLink>
        ))}
      </div>
    </section>
  );
}
