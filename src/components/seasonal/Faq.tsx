import type { SeasonalLayout } from '@/data/seasonal-layouts';
import styles from './SeasonalPage.module.css';
export function Faq({ items }: { items: SeasonalLayout['faq'] }) {
  if (!items.length) return null;
  return <div className={styles.faq}>{items.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>;
}
