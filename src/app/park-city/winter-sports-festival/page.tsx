import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { stayFacts } from "@/data/places";
import { getProperty } from "@/data/properties";
import { SEASONAL_CONTENT_ENABLED } from "@/lib/feature-flags";
import { socialImage } from "@/lib/site";
import { jsonLdString } from "@/lib/structured-data";
import { festivalJsonLd, festivalUrl, heading, heroImage, sources } from "./festival";
import styles from "./Festival.module.css";

const title = `${heading} | Roamstead Collective`;
const description = "Plan your stay for January 21 to 30, 2027. See the Park City Winter Sports Festival schedule and compare three homes in Park City and Midway, Utah.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: festivalUrl },
  openGraph: { title, description, url: festivalUrl, images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

const stretches = [
  {
    label: "Opening weekend",
    dates: "Jan 21–23",
    event: "The Snow League",
    venue: "Park City Mountain",
    days: [
      ["Thu 21", "Snowboard and freeski halfpipe qualifying"],
      ["Fri 22", "Quarterfinals"],
      ["Sat 23", "Semifinals and finals"],
    ],
    source: sources.snowLeague,
    link: "The Snow League schedule",
    plan: "Arrive Wednesday evening to settle in before qualifying. A Saturday night stay leaves Sunday for a slow breakfast after the finals.",
  },
  {
    label: "The week in between",
    dates: "Jan 24–27",
    event: "Skijoring and a concert",
    venue: "Park City",
    days: [
      ["Tue 26", "Skijoring exhibition by PRO Skijor"],
      ["Wed 27", "Learn to skijor and a free community concert"],
    ],
    note: "In Salt Lake City, the Utah Mammoth play at the Delta Center on Monday, Jan 25, at 7 p.m.",
    source: sources.festival,
    link: "Visit Park City schedule",
    plan: "Give yourself Tuesday to watch the exhibition and Wednesday to try skijoring. Leave the evening for the community concert.",
  },
  {
    label: "Closing weekend",
    dates: "Jan 28–30",
    event: "Stifel Freestyle International",
    venue: "FIS Freestyle World Cup at Deer Valley Resort",
    days: [
      ["Thu 28", "Moguls"],
      ["Fri 29", "Aerials"],
      ["Sat 30", "Dual moguls"],
    ],
    source: sources.deerValley,
    link: "Deer Valley World Cup details",
    plan: "Plan an early supper. Events at Deer Valley start at 7 p.m. MST each night, and the resort requires free spectator tickets.",
  },
];

const homes = [
  {
    slug: "lowell",
    name: "The Lowell",
    image: "/images/lowell/dining.jpg",
    alt: "The Lowell’s long dining table beside floor-to-ceiling windows",
    copy: "At the base of Park City Mountain, where The Snow League takes place. A full kitchen and a long table bring everyone back together for dinner.",
  },
  {
    slug: "powder-room",
    name: "Powder Room",
    image: "/images/powder-room/bedroom.jpg",
    alt: "King bed and seating beside the window in Powder Room",
    copy: "A studio inside the Lowell building at the mountain base, with a king bed, a futon and a kitchenette.",
  },
  {
    slug: "granary",
    name: "Granary",
    image: "/images/granary/fireplace.jpg",
    alt: "Seating around the gas fireplace in Granary’s living room",
    copy: "A quiet Midway base, a drive from the festival venues. Come back to mountain views, a full kitchen and a gas fireplace.",
  },
];

function FestivalSchedule() {
  return (
    <section id="schedule" className={styles.section}>
      <div className={styles.container}>
        <h2>Festival at a glance</h2>
        <ol className={styles.timeline}>
          {stretches.map(stretch => (
            <li key={stretch.label}>
              <div>
                <p className={styles.label}>{stretch.label}</p>
                <p className={styles.dates}>{stretch.dates}</p>
              </div>
              <div>
                <h3>{stretch.event}</h3>
                <p>{stretch.venue}</p>
                <a className={styles.link} href={stretch.source}>{stretch.link}</a>
                {SEASONAL_CONTENT_ENABLED && stretch.source === sources.snowLeague && (
                  <Link className={styles.link} href="/park-city/snow-league">Our Snow League stay guide</Link>
                )}
              </div>
              <div className={styles.days}>
                <dl>
                  {stretch.days.map(([day, event]) => (
                    <div key={day}>
                      <dt>{day}</dt>
                      <dd>{event}</dd>
                    </div>
                  ))}
                </dl>
                {stretch.note && <p>{stretch.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FestivalHomes() {
  return (
    <section id="homes" className={styles.section}>
      <div className={styles.container}>
        <h2>Homes in <span className="whitespace-nowrap">Park City</span> and Midway</h2>
        <div className={styles.homes}>
          {homes.map(home => {
            const property = getProperty(home.slug)!;
            return (
              <article key={home.slug}>
                <div className={styles.photo}>
                  <Image src={home.image} alt={home.alt} fill sizes="(max-width: 800px) 100vw, (max-width: 1180px) 52vw, 580px" />
                </div>
                <div className={styles.homeBody}>
                  <p className={styles.label}>{property.hero.locationLabel}</p>
                  <h3>{home.name}</h3>
                  <p className={styles.stats}>{stayFacts(property)}</p>
                  <p>{home.copy}</p>
                  <div className={styles.actions}>
                    <a className={styles.button} href={`/book/${home.slug}`}>Check dates at {home.name}</a>
                    <a className={styles.link} href={`/properties/${home.slug}`}>
                      See the home<span className="sr-only"> at {home.name}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function WinterSportsFestivalPage() {
  return (
    <article className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(festivalJsonLd) }} />
      <header className={styles.hero}>
        <Image src={heroImage} alt="A photographer beside a frosted stream below snowy peaks at dawn" fill priority sizes="100vw" />
        <div className={styles.container}>
          <h1>{heading}</h1>
          <p>Jan 21 to 30, 2027 · Park City, Utah</p>
          <div className={styles.actions}>
            <a className={styles.button} href="#homes">See the homes</a>
            <a className={styles.link} href="#schedule">See the festival schedule</a>
          </div>
        </div>
      </header>

      <section className={`${styles.section} ${styles.sand}`}>
        <div className={`${styles.container} ${styles.split}`}>
          <h2>Nine days in Park City</h2>
          <p className={styles.intro}>
            The festival begins in the halfpipe at Park City Mountain and ends with dual moguls at Deer Valley.
            The Park City Chamber of Commerce &amp; Visitors Bureau and U.S. Ski &amp; Snowboard are organizing the festival for the first time in 2027.
          </p>
        </div>
      </section>

      <FestivalSchedule />

      <section className={`${styles.section} rs-ink-band`}>
        <div className={styles.container}>
          <h2>Choose your stretch</h2>
          <div className={styles.plans}>
            {stretches.map(stretch => (
              <article key={stretch.label}>
                <h3>{stretch.label}</h3>
                <p>{stretch.plan}</p>
                <a className={styles.link} href="#homes">Compare the homes</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FestivalHomes />

      <section className={`${styles.section} ${styles.sand}`}>
        <div className={`${styles.container} ${styles.split}`}>
          <h2>Good to know</h2>
          <div className={styles.notes}>
            <p>
              Dates are preliminary and subject to change. <a href={sources.festival}>Visit Park City</a> lists the event as the Park City Winter Festival.
              The name may change.
            </p>
            <p>
              The organizers handle tickets, schedules and venue access. Confirm details with <a href={sources.snowLeague}>The Snow League</a>,{" "}
              <a href={sources.deerValley}>Deer Valley</a> and <a href={sources.fis}>FIS</a> before you travel.
            </p>
            <p>Roamstead Collective is not affiliated with, and is not a sponsor of, the festival, The Snow League, Park City Mountain, Deer Valley or FIS.</p>
            <p>Book direct with Roamstead Collective. Pick your dates here, then finish payment securely with our booking partner.</p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={`${styles.container} ${styles.split}`}>
          <h2>Festival questions</h2>
          <div className={styles.faq}>
            <details>
              <summary>When is the Park City Winter Sports Festival?</summary>
              <p>January 21 to 30, 2027. Check the <a href={sources.festival}>festival schedule</a> before you make plans.</p>
            </details>
            <details>
              <summary>Where can I watch The Snow League?</summary>
              <p>Park City Mountain hosts snowboard and freeski halfpipe competition from Thursday, January 21, through Saturday, January 23.</p>
            </details>
            <details>
              <summary>When can I try skijoring?</summary>
              <p>The learn-to-skijor event is Wednesday, January 27, the day after the PRO Skijor exhibition.</p>
            </details>
            <details>
              <summary>Do I need tickets for the World Cup at Deer Valley?</summary>
              <p>Yes. <a href={sources.deerValley}>Deer Valley Resort</a> requires free spectator tickets for the Stifel Freestyle International, a FIS Freestyle World Cup.</p>
            </details>
          </div>
        </div>
      </section>
    </article>
  );
}
