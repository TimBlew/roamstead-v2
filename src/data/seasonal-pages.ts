export const seasonalPages = {
  parkCity: {
    path: "/park-city/christmas-new-year",
    town: "Park City",
    townPath: "/park-city",
    title: "Christmas and New Year's at Park City Mountain | Studio Stay",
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
    title: "Midway, Utah in December | Fireplace Condo and Family Home",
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
};

export type SeasonalPageData = {
  path: string; town: string; townPath: string; title: string; description: string;
  heading: string; intro: string; slugs: string[]; image: string;
  sections: { heading?: string; paragraphs?: string[]; listingId?: number; slug?: string; cta?: string }[];
  faq?: { question: string; answer: string }[];
};
