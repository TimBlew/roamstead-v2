import { canonical } from "@/lib/site";

export const festivalUrl = canonical("/park-city/winter-sports-festival");
export const heading = "Where to stay for the Park City Winter Sports Festival";
export const heroImage = "/images/about/local-by-nature.jpg";
export const sources = {
  festival: "https://www.visitparkcity.com/winterfestival",
  snowLeague: "https://thesnowleague.com/events/s2-park-city-2027/",
  deerValley: "https://www.deervalley.com/media-room/111126-2027-fis-world-cup",
  fis: "https://www.fis-ski.com/DB/general/event-details.html?eventid=62806&seasoncode=2027&sectorcode=FS",
};

const address = {
  "@type": "PostalAddress",
  addressLocality: "Park City",
  addressRegion: "UT",
  addressCountry: "US",
};
const parkCity = { "@type": "Place", name: "Park City", address };

export const festivalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Event",
      name: "Park City Winter Sports Festival",
      alternateName: "Park City Winter Festival",
      startDate: "2027-01-21",
      endDate: "2027-01-30",
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: parkCity,
      organizer: {
        "@type": "Organization",
        name: "Park City Chamber of Commerce & Visitors Bureau",
        url: "https://www.visitparkcity.com",
      },
      url: festivalUrl,
      description: "The Snow League at Park City Mountain, skijoring and a community concert in Park City, and the FIS Freestyle World Cup at Deer Valley Resort.",
      image: canonical(heroImage),
      subEvent: [
        {
          "@type": "Event",
          name: "The Snow League Park City",
          startDate: "2027-01-21",
          endDate: "2027-01-23",
          location: { "@type": "Place", name: "Park City Mountain", address },
          url: sources.snowLeague,
        },
        {
          "@type": "Event",
          name: "PRO Skijor skijoring exhibition",
          startDate: "2027-01-26",
          endDate: "2027-01-26",
          location: parkCity,
          url: sources.festival,
        },
        {
          "@type": "Event",
          name: "Learn to skijor and free community concert",
          startDate: "2027-01-27",
          endDate: "2027-01-27",
          location: parkCity,
          url: sources.festival,
        },
        {
          "@type": "Event",
          name: "Stifel Freestyle International FIS Freestyle World Cup",
          startDate: "2027-01-28",
          endDate: "2027-01-30",
          location: { "@type": "Place", name: "Deer Valley Resort", address },
          url: sources.deerValley,
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: canonical("/") },
        { "@type": "ListItem", position: 2, name: "Park City", item: canonical("/park-city") },
        { "@type": "ListItem", position: 3, name: heading, item: festivalUrl },
      ],
    },
  ],
};
