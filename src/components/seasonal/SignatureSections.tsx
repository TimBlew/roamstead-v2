import Image from 'next/image';
import type { SeasonalLayout, SeasonalSlot } from '@/data/seasonal-layouts';
import { SourceNote } from './SourceNote';
import styles from './SeasonalPage.module.css';
function Slot({ slot }: { slot: SeasonalSlot }) {
  return <div className={styles.slot}>{slot.time && <p className={styles.time}>{slot.time}</p>}<h3>{slot.title}</h3><p>{slot.body}</p>{slot.place && <p className={styles.place}>{slot.place}</p>}{slot.note && <p>{slot.note}</p>}{slot.source && <SourceNote links={[slot.source]} />}</div>;
}
function Signature({ data }: { data: SeasonalLayout['signature'] }) {
  return <section id={data.id} className={`${styles.section} ${styles[data.variant]} ${data.variant === 'days' ? 'rs-ink-band' : data.variant === 'weekend' ? 'rs-green-band' : ''}`}><div className={styles.container}>
    {data.eyebrow && <p className={styles.eyebrow}>{data.eyebrow}</p>}<h2>{data.heading}</h2><p className={styles.sub}>{data.sub}</p>
    {data.variant === 'evening' ? <div className={styles.rhythm}>{data.groups.flatMap(g => g.slots).map(slot => <div className={styles.rhythmRow} key={slot.time}>{slot.image ? <div className={styles.photo}><Image src={slot.image} alt="" fill sizes="(max-width: 700px) 100vw, 50vw" /></div> : <div className={`${styles.townSquare} ${slot.panel?.tone === 'sage' ? styles.sagePanel : ''}`}>{slot.panel?.text}</div>}<Slot slot={slot} /></div>)}</div> : <div className={styles.groups}>{data.groups.map(group => <div className={styles.group} key={group.label}><p className={styles.dayLabel}>{data.variant === 'days' ? <><span>{group.label.split(' ')[0]}</span><b>{group.label.split(' ')[1]}</b></> : group.label}</p>{group.slots.map(slot => <Slot key={slot.title} slot={slot} />)}</div>)}{data.variant === 'timeline' && <div className={styles.axis}><span>Dec 18</span><span>21</span><span>24</span><span>27</span><span>30</span><span>Jan 1</span></div>}</div>}
    {data.source && <SourceNote {...data.source} />}
  </div></section>;
}
export const DayColumns = Signature;
export const HolidayTimeline = Signature;
export const EveningRhythm = Signature;
export const WeekendItinerary = Signature;
