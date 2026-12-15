import { seasonalLayouts, type SeasonalLayout } from "@/data/seasonal-layouts";

const existingPages = {
  parkCity: {
    path: "/park-city/christmas-new-year",
    town: "Park City",
    townPath: "/park-city",
    title: "Last-Minute Park City Christmas and New Year Rentals",
    metaDescription: "Last-minute Christmas and New Year's stays at the Park City Mountain base: Powder Room, a studio, and The Lowell, a 2-bedroom condo. Check holiday dates.",
    description: "Planning Christmas or New Year's in Park City? Powder Room is a studio at the Park City Mountain base, with a pool and hot tub. Check dates and book direct.",
    heading: "Christmas and New Year's at the base of Park City Mountain",
    intro: "Powder Room is a studio at the Park City Mountain Resort base, steps from the snow. Check Christmas and New Year dates on the calendar and book direct.",
    slugs: ["powder-room", "lowell"],
    image: "/images/powder-room/bedroom.jpg",
    sections: [
      { listingId: 455633, slug: "powder-room" },
      {
        heading: "What your days can look like",
        paragraphs: [
          "Park City Mountain is at the base, and Deer Valley is the town's other ski resort.",
          "The studio sits at the resort base, steps from the snow, with on-site ski rental, tuning, and ski storage through Park City Sport.",
          "The building has an outdoor pool, an outdoor hot tub, and a fitness center.",
          "Historic Main Street is close: the free bus stop nearby runs about every five minutes and typically gets there in three to five.",
        ],
      },
      {
        heading: "The studio",
        paragraphs: [
          "Sleeps 4: 1 California King and 1 full/queen futon. Best fit: 2 adults and 2 small children, or 3 adults.",
          "1 private full bath. Kitchenette with microwave, mini fridge, coffee maker, and kettle. Outdoor BBQ grill.",
          "Elevator and underground parking. Host reachable by call or text 24/7.",
          "Optional daily maid and concierge services, extra cost, subject to availability.",
        ],
      },
      {
        heading: "Need more room?",
        paragraphs: ["The Lowell, also at the Park City Mountain base, is a 2-bedroom condo that sleeps 8. Check dates on the calendar, or see The Lowell."],
        listingId: 455632, slug: "lowell",
      },
      {
        heading: "Booking",
        paragraphs: ["Pick your dates here, then finish payment securely with our booking partner."],
        cta: "Check Christmas and New Year dates", slug: "powder-room",
      },
    ],
    faq: [
      { question: "Is it ski-in, ski-out?", answer: "Powder Room is at the Park City Mountain Resort base, steps from the snow. We do not describe it as ski-in or ski-out." },
      { question: "What is the minimum stay?", answer: "The live calendar shows the minimum stay when you pick dates." },
      { question: "Do I need a car?", answer: "Not required to reach Main Street. The base is a hub for many bus routes." },
    ],
  },
  midway: {
    path: "/midway/december",
    town: "Midway",
    townPath: "/midway",
    title: "Midway, Utah in December | Vacation Rentals in Town",
    metaDescription: "Midway, Utah in December: Granary, a 1-bedroom condo with a fireplace, and Hygge House, a 4-bedroom home with a sauna. Check dates and book direct.",
    description: "December in Midway, in the Heber Valley. Granary, a 1-bedroom condo with a fireplace, and Hygge House, a 4-bedroom home with a sauna. Check dates and book direct.",
    heading: "December in Midway, Utah",
    intro: "Midway is a mountain town in Utah's Heber Valley. Two Roamstead Collective stays are here: Granary, a 1-bedroom condo, and Hygge House, a 4-bedroom home. Check December dates on the calendars and book direct.",
    slugs: ["granary", "hygge-house"],
    image: "/images/granary/exterior.jpg",
    sections: [
      {
        heading: "Granary, for two to four",
        paragraphs: ["A renovated ground-floor 1-bedroom condo with a gas fireplace, a full kitchen with a Keurig and dishwasher, mountain views, a dedicated workspace with fast Wi-Fi, and an in-unit washer and dryer. King bed plus a pull-out couch. One covered parking spot. Walk to Midway's restaurants and shops."],
        listingId: 455631, slug: "granary", cta: "Check Granary dates",
      },
      {
        heading: "Hygge House, for families and groups up to 10",
        paragraphs: ["Room for the whole group:", "Four bedrooms, three baths, a private 4-person sauna, a dedicated office, a garage gym with ski and bike storage, a fenced yard with a fire pit, and a kitchen island that seats 8. Pets allowed."],
        listingId: 455635, slug: "hygge-house", cta: "Check Hygge House dates",
      },
      {
        heading: "Room to settle in",
        paragraphs: [
          "At Hygge House, the two-car garage is set up for bikes, skis, boards, and other mountain gear, while also doubling as a private gym with a rack, bench, dumbbells, and yoga mats.",
          "Inside, the second living room adds another place to spread out, with an electric piano and a game table that seats eight.",
          "At Granary, the fully stocked kitchen includes a Keurig, dishwasher, and dining table for four, all within an open floor plan with mountain views. A dedicated workspace and fast Wi-Fi make the condo easy to use for longer stays or a little work between plans.",
        ],
      },
      {
        heading: "Midway and the Heber Valley",
        paragraphs: ["Midway sits in Utah's Heber Valley, with mountain views and a small-town main street. Granary is a walk to Midway's restaurants and shops. Hygge House is a four-bedroom home with a private sauna, a dedicated office, and a fenced yard.", "This page is for planning a December stay in Midway. Use the calendars to see which nights are open and what minimum stay applies, then finish booking on the stay that fits."],
      },
      {
        heading: "Soldier Hollow",
        paragraphs: ["Soldier Hollow Nordic Center is in Midway. Nordic skiing and tubing there are snow-dependent. Check the Soldier Hollow FAQ for current operating status before you go. Tickets and activities are booked with Soldier Hollow. A stay at Hygge House or Granary does not include admission, gear, or a reserved time."],
      },
      {
        heading: "Homestead Crater",
        paragraphs: ["The Crater is at Homestead in Midway. Reservations and admission are separate, and they are booked with Homestead. The official Crater page says it will be closed for renovations in April and May 2027. A stay at Hygge House or Granary does not include Crater access."],
      },
      {
        heading: "December dates",
        paragraphs: ["Use the calendars to see which nights are open and what minimum stay applies.", "More Midway planning, including official links to the Soldier Hollow FAQ and the Homestead Crater page, is on the Midway page."],
      },
    ],
  },
  snowLeague: {
    path: "/park-city/snow-league",
    town: "Park City",
    townPath: "/park-city",
    title: "The Snow League Park City 2027, Jan 21–23 | Where to Stay",
    metaDescription: "The Snow League runs January 21 to 23, 2027 at Park City Mountain. The Lowell and Powder Room are at the base. Check dates and book direct.",
    description: "The Snow League is scheduled for January 21 to 23, 2027 at Park City Mountain. Stay at The Lowell, a 2-bedroom condo at the base. Check dates and book direct.",
    heading: "The Snow League at Park City Mountain",
    intro: "The Snow League is scheduled for January 21 to 23, 2027 at Park City Mountain. The Lowell is a Roamstead Collective 2-bedroom condo at the Park City Mountain base. Dates are listed by the organizer and are subject to change. Confirm them on the official event page, then check dates on the calendar and book direct.",
    slugs: ["lowell"],
    image: "/images/lowell/exterior.jpg",
    sections: [
      {
        heading: "The event",
        paragraphs: [
          "The Snow League, Season Two Event Two, is scheduled for Thursday, January 21 through Saturday, January 23, 2027 at Park City Mountain in Park City, Utah.",
          "The organizer lists qualifying on January 21, quarterfinals on January 22, and semifinals and finals on January 23, in snowboard and freeski halfpipe.",
          "Roamstead Collective is not affiliated with, and is not a sponsor of, The Snow League or Park City Mountain. Event tickets, schedules, and venue access are handled by the organizer.",
        ],
        sourceLabel: "The Snow League Park City event page",
        sourceHref: "https://thesnowleague.com/events/s2-park-city-2027/",
      },
      {
        heading: "The Lowell",
        paragraphs: [
          "The Lowell is a 2-bedroom condo at the Park City Mountain base. It sleeps 8, with a steam shower and bathtub in the condo, plus the building's heated outdoor pool, hot tub, and fitness center.",
          "Check dates on the calendar, or see The Lowell.",
        ],
        listingId: 455632, slug: "lowell", cta: "Check dates at The Lowell",
      },
      {
        heading: "Booking",
        paragraphs: [
          "Pick your dates here, then finish payment securely with our booking partner.",
          "More Park City planning, including Christmas and New Year's, is on the Park City page.",
        ],
      },
    ],
    faq: [
      { question: "Are these dates final?", answer: "Dates are listed by The Snow League and are subject to change. Confirm them on the official event page before you travel." },
      { question: "Is Roamstead Collective part of the event?", answer: "No. We offer a stay at The Lowell, at the Park City Mountain base. We are not affiliated with The Snow League or Park City Mountain." },
    ],
  },
  midwayJanuary: {
    path: "/midway/january",
    town: "Midway",
    townPath: "/midway",
    title: "January in Midway, Utah 2027 | Granary Vacation Rental",
    metaDescription: "January in Midway, Utah: the Midway Winter Classic, January 22 to 23, 2027, and the Soldier Hollow JNQ, January 23 to 24. Stay at Granary.",
    description: "The Midway Winter Classic is January 22 to 23, 2027, and the Soldier Hollow JNQ is January 23 to 24. Stay at Granary in Midway. Check dates and book direct.",
    heading: "January events in Midway, Utah",
    intro: "Two public events are scheduled in Midway and nearby Heber City in late January 2027: the Midway Winter Classic and the Intermountain Division JNQ #1 Super Qualifier at Soldier Hollow. Granary is a Roamstead Collective 1-bedroom condo in Midway. Dates are listed by each organizer and are subject to change. Confirm them on the official pages, then check dates on the calendar and book direct.",
    slugs: ["granary"],
    image: "/images/granary/exterior.jpg",
    sections: [
      {
        heading: "Midway Winter Classic",
        paragraphs: [
          "The 2nd annual Midway Winter Classic Series is scheduled for January 22 and 23, 2027. The Park City Pioneers host the Breckenridge Vipers.",
          "The organizer lists a Friday, January 22 game at 7 p.m. at Black Rock Event Center in Heber City, Utah, and a Saturday, January 23 outdoor game at 2 p.m. at Midway Ice Rink in Midway, Utah.",
          "Roamstead Collective is not affiliated with, and is not a sponsor of, the Park City Pioneers, the Breckenridge Vipers, or this series. Tickets and event details are handled by the organizer.",
        ],
        sourceLabel: "Park City Pioneers Midway Winter Classic announcement",
        sourceHref: "https://www.parkcitypioneers.com/post/pioneers-set-to-host-2nd-annual-midway-winter-classic-game",
      },
      {
        heading: "Soldier Hollow JNQ #1 Super Qualifier",
        paragraphs: [
          "The Intermountain Division JNQ #1 Super Qualifier is scheduled for January 23 and 24, 2027 at Soldier Hollow Nordic Center in Midway, Utah.",
          "The organizer lists a freestyle sprint on January 23 and a classic individual start on January 24.",
          "Roamstead Collective is not affiliated with, and is not a sponsor of, Intermountain Division or Soldier Hollow. Race entry, spectator information, and venue access are handled by the organizer.",
        ],
        sourceLabel: "Intermountain Division JNQ #1 Super Qualifier page",
        sourceHref: "https://www.intermountainxc.com/new-events/2027/1/23/jnq-1-uper-qualifier",
      },
      {
        heading: "Granary",
        paragraphs: [
          "Granary is a renovated ground-floor 1-bedroom condo in Midway, with a gas fireplace, a full kitchen, mountain views, and an in-unit washer and dryer. It sleeps 4, with a king bed plus a pull-out couch, and is a walk to Midway's restaurants and shops.",
          "Check dates on the calendar, or see the Midway page for other Midway stays.",
        ],
        listingId: 455631, slug: "granary", cta: "Check dates at Granary",
      },
      {
        heading: "Soldier Hollow",
        paragraphs: ["Soldier Hollow Nordic Center is in Midway. Nordic skiing and tubing there are snow-dependent. Check the Soldier Hollow FAQ for current operating status before you go. Tickets and activities are booked with Soldier Hollow. A stay at Granary does not include admission, gear, or a reserved time."],
        sourceLabel: "Soldier Hollow FAQ",
        sourceHref: "https://utaholympiclegacy.org/faq/soldier-hollow/",
      },
      {
        heading: "January dates",
        paragraphs: [
          "Use the calendars to see which nights are open and what minimum stay applies.",
          "More Midway planning, including official links to the Soldier Hollow FAQ and the Homestead Crater page, is on the Midway page.",
        ],
      },
    ],
    faq: [
      { question: "Are these dates final?", answer: "Dates are listed by each organizer and are subject to change. Confirm them on the official event pages before you travel." },
      { question: "Is Roamstead Collective part of these events?", answer: "No. We offer a stay at Granary in Midway. We are not affiliated with the Midway Winter Classic, Intermountain Division, or Soldier Hollow." },
    ],
  },
};

export const seasonalPages = {
  parkCity: { ...existingPages.parkCity, layout: seasonalLayouts.parkCity },
  midway: { ...existingPages.midway, layout: seasonalLayouts.midway },
  snowLeague: { ...existingPages.snowLeague, layout: seasonalLayouts.snowLeague },
  midwayJanuary: { ...existingPages.midwayJanuary, layout: seasonalLayouts.midwayJanuary },
};

export type SeasonalPageData = {
  layout: SeasonalLayout;
  path: string; town: string; townPath: string; title: string; description: string;
  // Search and social copy is independent of the WebPage JSON-LD description.
  metaDescription: string;
  heading: string; intro: string; slugs: string[]; image: string;
  sections: { heading?: string; paragraphs?: string[]; listingId?: number; slug?: string; cta?: string; sourceLabel?: string; sourceHref?: string }[];
  faq?: { question: string; answer: string }[];
};
