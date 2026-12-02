import type { SeasonalLink } from '@/data/seasonal-layouts';
import styles from './SeasonalPage.module.css';
export function SourceNote({ text, links }: { text?: string; links: SeasonalLink[] }) {
  return <div className={styles.source}>{text && <p>{text}</p>}<div>{links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}</div></div>;
}
