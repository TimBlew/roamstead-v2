export type SeasonalAccent = "stone" | "sage" | "sageDeep" | "cream"; // #D8CCC4, #B6C5B9, #9BB1A1, #FFFCFB
export type SeasonalSource = { label: string; url: string };
export type SeasonalItem = {
  id: "midway-december" | "park-city-christmas" | "park-city-snow-league" | "midway-january";
  path: string;
  town: "Midway" | "Park City";
  title: string;
  whenLabel: string;
  startDate: string; // YYYY-MM-DD in America/Denver
  endDate: string;
  showUntil: string; // Last day shown, inclusive in America/Denver
  homes: string[];
  image: string;
  imageAlt: string;
  line: string;
  ctaLabel: string;
  accent: SeasonalAccent;
  sources: SeasonalSource[];
};

export const seasonalItems: readonly SeasonalItem[] = [
  {
    id: "park-city-christmas",
    path: "/park-city/christmas-new-year",
    town: "Park City",
    title: "Christmas and New Year's at the base",
    whenLabel: "Dec 18 – 31",
    startDate: "2026-12-18",
    endDate: "2026-12-31",
    showUntil: "2026-12-31",
    homes: ["powder-room", "lowell"],
    image: "/images/lowell/pool.jpg",
    imageAlt: "Heated outdoor pool and hot tub at The Lowell",
    line: "Fireworks at Canyons Village on December 18, torches down the mountain on Christmas Eve. In between, the pool and hot tub are heated.",
    ctaLabel: "Plan the holidays",
    accent: "stone",
    sources: [{
      label: "Park City Mountain 2026-27 season announcement",
      url: "https://news.vailresorts.com/park-city-mountain-kicks-off-its-2026-27-season-with-new-lifts-snowmaking-and-more",
    }],
  },
  {
    id: "midway-december",
    path: "/midway/december",
    town: "Midway",
    title: "December in Midway",
    whenLabel: "All December",
    startDate: "2026-12-01",
    endDate: "2026-12-31",
    showUntil: "2026-12-31",
    homes: ["granary", "hygge-house"],
    image: "/images/granary/fireplace.jpg",
    imageAlt: "Gas fireplace in the Granary living room",
    line: "Soldier Hollow opens to day-pass skiers on December 12. Come home to a gas fireplace.",
    ctaLabel: "Plan December",
    accent: "sage",
    sources: [{
      label: "Soldier Hollow FAQ, Utah Olympic Legacy Foundation",
      url: "https://utaholympiclegacy.org/faq/soldier-hollow/",
    }],
  },
  {
    id: "park-city-snow-league",
    path: "/park-city/snow-league",
    town: "Park City",
    title: "The Snow League",
    whenLabel: "Jan 21 – 23",
    startDate: "2027-01-21",
    endDate: "2027-01-23",
    showUntil: "2027-01-23",
    homes: ["lowell", "powder-room"],
    image: "/images/powder-room/resort-base.jpg",
    imageAlt: "Park City Mountain base area near the Powder Room",
    line: "Halfpipe heats Thursday, finals Saturday, free après sets outside Legacy Lodge.",
    ctaLabel: "Plan the weekend",
    accent: "sageDeep",
    sources: [{
      label: "The Snow League Park City event page",
      url: "https://thesnowleague.com/events/s2-park-city-2027/",
    }],
  },
  {
    id: "midway-january",
    path: "/midway/january",
    town: "Midway",
    title: "A January weekend in Midway",
    whenLabel: "Jan 22 – 24",
    startDate: "2027-01-22",
    endDate: "2027-01-24",
    showUntil: "2027-01-24",
    homes: ["granary"],
    image: "/images/about/local-by-nature.jpg",
    imageAlt: "A photographer on a frosted stream below snowy peaks at dawn",
    line: "Outdoor hockey on Town Square, junior Nordic racing at Soldier Hollow.",
    ctaLabel: "Plan late January",
    accent: "cream",
    sources: [
      {
        label: "Park City Pioneers Midway Winter Classic announcement",
        url: "https://www.parkcitypioneers.com/post/pioneers-set-to-host-2nd-annual-midway-winter-classic-game",
      },
      {
        label: "Intermountain Division JNQ #1 Super Qualifier page",
        url: "https://www.intermountainxc.com/new-events/2027/1/23/jnq-1-uper-qualifier",
      },
    ],
  },
];
