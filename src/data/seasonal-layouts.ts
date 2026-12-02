export type SeasonalLink = { label: string; href: string };
export type SeasonalSlot = { time: string; title: string; body: string; place?: string; note?: string; source?: SeasonalLink; image?: string; panel?: { text: string; tone: 'sage' | 'sand' } };
export type SeasonalLayout = {
  hero: { variant: 'collage' | 'inset' | 'split' | 'full'; label: string; dek: string; images: string[]; alt: string; caption?: string; primary: SeasonalLink; secondary?: SeasonalLink; facts?: { label: string; value: string }[] };
  signature: { variant: 'days' | 'timeline' | 'evening' | 'weekend'; id?: string; eyebrow?: string; heading: string; sub: string; groups: { label: string; slots: SeasonalSlot[] }[]; source?: { text: string; links: SeasonalLink[] } };
  between?: { heading: string; items: { heading?: string; body: string }[]; variant?: 'quote' };
  homes: { variant: 'pair' | 'lead' | 'compare'; heading: string; sub?: string; cards: { slug: string; label: string; fact: string; button: SeasonalLink; image: string }[] };
  faq: { question: string; answer: string }[];
  notice?: { text: string; showUntil: string; source: SeasonalLink };
};
const skiAnswer = "It's at the Park City Mountain Resort base, steps from the snow. We don't describe it as ski-in, ski-out.";
const snowSource = { label: 'The Snow League Park City event page', href: 'https://thesnowleague.com/events/s2-park-city-2027/' };
const soldierSource = { label: 'Soldier Hollow FAQ', href: 'https://utaholympiclegacy.org/faq/soldier-hollow/' };
const snowDates = '?start=2027-01-21&end=2027-01-24';
const holidayDates = '?start=2026-12-19&end=2027-01-01';
const januaryDates = '?start=2027-01-22&end=2027-01-24';
export const seasonalLayouts: Record<string, SeasonalLayout> = {
  snowLeague: {
    hero: { variant: 'split', label: 'January 2027', dek: "Shaun White's halfpipe league brings its second season to Park City Mountain's superpipe for three days of snowboard and freeski competition. Two of our homes are at the base.", images: ['/images/powder-room/resort-base.jpg'], alt: 'The Park City Mountain base.', caption: 'The Park City Mountain base.', primary: { label: 'Check Jan 21 – 24 availability', href: '/book/lowell' + snowDates }, secondary: { label: 'See the schedule', href: '#schedule' }, facts: [{ label: 'Competition', value: 'Jan 21 – 23' }, { label: 'Venue', value: 'Park City Mountain' }, { label: 'Homes that fit', value: '2 at the base' }] },
    signature: { variant: 'days', id: 'schedule', eyebrow: 'January 20 – 23', heading: 'Four days, one superpipe', sub: 'Heats run head to head. Times are Mountain time, as listed by the organizer.', groups: [
      { label: 'Wednesday 20', slots: [{ time: '', title: 'The Athlete Draw', body: 'The bracket gets drawn and the weekend opens.', place: 'Canyons Village' }] },
      { label: 'Thursday 21', slots: [{ time: '', title: 'Qualifying', body: 'Heats from 9:05 a.m., with practice runs in between. Heat winners advance.', place: 'Superpipe' }] },
      { label: 'Friday 22', slots: [{ time: '', title: 'Quarterfinals', body: 'From 10 a.m. Then LP Giobbi plays a free set outside Legacy Lodge at 4 p.m.', place: 'Superpipe · Base' }] },
      { label: 'Saturday 23', slots: [{ time: '', title: 'Semis and finals', body: 'Finals from 11:45 a.m., podium at 3 p.m., then Disco Dom outside Legacy Lodge.', place: 'Superpipe · Base' }] }
    ], source: { text: "From the organizer's event page, checked Dec 2, 2026. Dates and times can change.", links: [snowSource] } },
    between: { heading: 'How the days go from the base', items: [
      { heading: 'Mornings', body: 'Coffee in the kitchen, boots on, lift next. On Thursday and Friday you can ski in the morning and catch heats after lunch.' },
      { heading: 'Afternoons', body: 'Finals land early Saturday afternoon. Tickets and viewing areas are handled by the organizer, not by us.' },
      { heading: 'Evenings', body: 'The free après sets play outside Legacy Lodge. After that, the heated pool and hot tub in the building.' }
    ] },
    homes: { variant: 'pair', heading: 'Homes that fit this weekend', sub: 'Same building, two sizes. The buttons open each calendar with Thursday to Sunday already picked.', cards: [
      { slug: 'lowell', label: 'Park City', image: '/images/lowell/dining.jpg', fact: 'For a crew or two families. Steam shower and bathtub in the condo.', button: { label: 'Check Jan 21 – 24 at The Lowell', href: '/book/lowell' + snowDates } },
      { slug: 'powder-room', label: 'Park City', image: '/images/powder-room/bedroom.jpg', fact: 'For two, or a small family. Ski rental, tuning and storage on site through Park City Sport.', button: { label: 'Check Jan 21 – 24 at Powder Room', href: '/book/powder-room' + snowDates } }
    ] },
    faq: [{ question: 'Are these dates final?', answer: "They're the organizer's dates as of December 2, 2026. Check the official page before you travel." }, { question: 'Is the condo ski-in, ski-out?', answer: skiAnswer }]
  },
  parkCity: {
    hero: { variant: 'inset', label: 'Dec 18 – 31', dek: 'Two weeks when Park City Mountain lights up, with fireworks at Canyons Village and torches on Christmas Eve. Our two homes here sit at the base, so the lifts are the easy part.', images: ['/images/lowell/pool.jpg'], alt: "The building's heated outdoor pool, after dark.", caption: "The building's heated outdoor pool, after dark.", primary: { label: 'Check holiday dates', href: '/book/powder-room' + holidayDates }, secondary: { label: "See what's on", href: '#whats-on' } },
    signature: { variant: 'timeline', id: 'whats-on', heading: 'The holiday weeks', sub: "What's on around Park City Mountain, set out on the calendar so you can see where your nights fall.", groups: [
      { label: 'Dec 18', slots: [{ time: '', title: 'Silver Sky Night', body: 'Live music, cocoa and fireworks after sunset.', place: 'Canyons Village' }] },
      { label: 'Dec 24', slots: [{ time: '', title: 'Christmas Eve torchlight', body: 'Torches down the mountain, with caroling, ice sculptures and fireworks.', place: 'Canyons Village' }] }
    ], source: { text: 'Park City Mountain dates from the Vail Resorts season release, Nov 25, 2026.', links: [{ label: 'Park City Mountain', href: 'https://news.vailresorts.com/park-city-mountain-kicks-off-its-2026-27-season-with-new-lifts-snowmaking-and-more' }] } },
    between: { heading: 'Between the big nights', variant: 'quote', items: [{ body: 'Most of the holiday happens in the gaps. A slow morning, a few runs, the hot tub before dinner.' }, { body: "Canyons Village, where the torchlight and fireworks happen, is the resort's other base, so plan the trip across town on the busy nights." }] },
    homes: { variant: 'lead', heading: 'Where to stay for the holidays', cards: [
      { slug: 'powder-room', label: 'Park City · for 2 to 4', image: '/images/powder-room/bedroom.jpg', fact: 'California King and a full/queen futon. Kitchenette, outdoor pool and hot tub, ski storage on site.', button: { label: 'Check holiday dates', href: '/book/powder-room' + holidayDates } },
      { slug: 'lowell', label: 'Same building · need more room?', image: '/images/lowell/dining.jpg', fact: 'Steam shower and bathtub', button: { label: 'Check holiday dates at The Lowell', href: '/book/lowell' + holidayDates } }
    ] }, faq: [{ question: 'Is it ski-in, ski-out?', answer: skiAnswer }]
  },
  midway: {
    hero: { variant: 'collage', label: 'December', dek: 'A small Heber Valley town that does winter on its Town Square. Two of our homes are here, one for a couple and one for the whole group.', images: ['/images/granary/fireplace.jpg', '/images/hygge-house/kitchen.jpg', '/images/hygge-house/garage-gym.jpg'], alt: 'December in Midway, Utah', primary: { label: 'Check December dates', href: '#homes' } },
    signature: { variant: 'evening', heading: 'An evening in Midway', sub: 'How a December day tends to go when you stay in town.', groups: [{ label: '', slots: [
      { time: '2 p.m.', title: 'Out to Soldier Hollow', body: "Nordic trails and tubing on the edge of town, when there's snow. Day passes and group lessons start December 12.", note: 'Snow-dependent.', source: soldierSource, panel: { text: 'Soldier Hollow', tone: 'sage' } },
      { time: '6 p.m.', title: 'Town Square', body: "Granary is a walk to Midway's restaurants.", panel: { text: 'Town Square', tone: 'sand' } },
      { time: '8 p.m.', title: 'Back by the fire', body: 'Gas fireplace at Granary. At Hygge House, the private sauna and the fire pit in the fenced yard.', image: '/images/granary/dining.jpg' }
    ] }] },
    homes: { variant: 'compare', heading: 'Two homes, two sizes', sub: "Both are in Midway. Pick by who's coming.", cards: [
      { slug: 'granary', label: 'For two to four', image: '/images/granary/kitchen.jpg', fact: 'Ground floor, gas fireplace, full kitchen with a Keurig, a dedicated workspace with fast Wi-Fi.', button: { label: 'Check December at Granary', href: '/book/granary' } },
      { slug: 'hygge-house', label: 'For up to ten', image: '/images/hygge-house/kitchen.jpg', fact: 'Private sauna, garage gym with ski storage, kitchen island that seats 8. Pets allowed.', button: { label: 'Check December at Hygge House', href: '/book/hygge-house' } }
    ] }, faq: []
  },
  midwayJanuary: {
    hero: { variant: 'full', label: 'Jan 22 – 24, 2027', dek: 'Outdoor hockey on Town Square and junior Nordic racing at Soldier Hollow, on the same weekend, both in the Heber Valley.', images: ['/images/about/local-by-nature.jpg'], alt: 'A photographer on a frosted stream below snowy peaks at dawn', primary: { label: 'Check Jan 22 – 24 at Granary', href: '/book/granary' + januaryDates }, secondary: { label: 'See the weekend', href: '#weekend' }, facts: [{ label: 'Friday', value: 'Hockey in Heber City' }, { label: 'Saturday', value: 'Sprints, then hockey outdoors' }, { label: 'Sunday', value: 'Classic races at Soldier Hollow' }] },
    signature: { variant: 'weekend', id: 'weekend', heading: 'The weekend, planned out', sub: 'Two organizers, one weekend. Tickets, entry and spectator details come from each of them.', groups: [
      { label: 'Fri Jan 22', slots: [{ time: 'Afternoon', title: 'Check in, settle in', body: "Granary is a walk from Midway's restaurants." }, { time: '7 p.m.', title: 'Pioneers vs. Breckenridge Vipers', body: 'Game one of the Midway Winter Classic Series.', place: 'Black Rock Event Center · Heber City' }] },
      { label: 'Sat Jan 23', slots: [{ time: 'From 8 a.m.', title: 'Freestyle sprint', body: 'JNQ #1 Super Qualifier, junior Nordic heats.', place: 'Soldier Hollow Nordic Center' }, { time: '2 p.m.', title: 'Hockey outdoors', body: 'Game two, on the open-air rink.', place: 'Midway Ice Rink · Town Square' }] },
      { label: 'Sun Jan 24', slots: [{ time: 'Sunday', title: 'Classic individual start', body: 'Day two of the qualifier, wrapping up by 4 p.m.', place: 'Soldier Hollow Nordic Center' }] }
    ], source: { text: 'From the Park City Pioneers and Intermountain Division event pages, checked Dec 2, 2026. Dates can change.', links: [{ label: 'Park City Pioneers Midway Winter Classic announcement', href: 'https://www.parkcitypioneers.com/post/pioneers-set-to-host-2nd-annual-midway-winter-classic-game' }, { label: 'Intermountain Division JNQ #1 Super Qualifier page', href: 'https://www.intermountainxc.com/new-events/2027/1/23/jnq-1-uper-qualifier' }] } },
    homes: { variant: 'lead', heading: 'Where to stay', cards: [{ slug: 'granary', label: 'Midway · for 2 to 4', image: '/images/granary/kitchen.jpg', fact: 'Gas fireplace, full kitchen, in-unit washer and dryer for the wet gear.', button: { label: 'Check Jan 22 – 24 at Granary', href: '/book/granary' + januaryDates } }] },
    faq: [{ question: 'Is Roamstead part of these events?', answer: "No. We're not affiliated with the Midway Winter Classic, Intermountain Division or Soldier Hollow." }]
  }
};
