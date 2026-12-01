/** Booking-card metadata only; keep the full property content out of the calendar bundle. */
export const ROAMSTEAD_HOMES = [
  { listingId: 455635, slug: "hygge-house", name: "Hygge House", town: "Midway", capacity: 10, thumbnail: "https://d2ol7oe51mr4n9.cloudfront.net/user_3JhtTKjJmo2R3mPhsBJElt2FRYV/e4251f0c-76c0-4125-9077-c6d5063ae636.png" },
  { listingId: 455631, slug: "granary", name: "Granary", town: "Midway", capacity: 4, thumbnail: "/images/granary/kitchen.jpg" },
  { listingId: 455632, slug: "lowell", name: "The Lowell", town: "Park City", capacity: 8, thumbnail: "/images/lowell/exterior.jpg" },
  { listingId: 455633, slug: "powder-room", name: "Powder Room", town: "Park City", capacity: 4, thumbnail: "/images/powder-room/bedroom.jpg" },
] as const;
export type RoamsteadHome = (typeof ROAMSTEAD_HOMES)[number];
