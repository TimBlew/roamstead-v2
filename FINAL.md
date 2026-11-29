# Preview-only SEO fixes

Preview-only, approved by Tim at 6:02 PM ET on November 29, 2026 via Roamstead Revenue. Must not merge or go to production without Tim's separate GO. Keep this PR draft and auto-merge off.

## 1. Verified PostalAddress fields

| Property | streetAddress | addressLocality | addressRegion | postalCode | addressCountry | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Hygge House | 30 South 700 East | Midway | UT | 84049 | US | Street, locality, region, ZIP and country: Tim-approved Roamstead Revenue live audit, November 29, 2026 (Utah/US address supplied in task); locality also matches properties.ts hero.locationLabel. |
| Granary | 695 East Main Street, Unit 104 | Midway | UT | 84049 | US | Street, locality, region, ZIP and country: same approved audit; locality also matches properties.ts hero.locationLabel. |
| The Lowell | omitted | Park City | UT | omitted | US | Locality: src/data/properties.ts hero.locationLabel; UT/US retained from src/lib/structured-data.ts and task-approved fallback. |
| Powder Room | omitted | Park City | UT | omitted | US | Locality: src/data/properties.ts hero.locationLabel; UT/US retained from src/lib/structured-data.ts and task-approved fallback. |

Repo search found no verified Lowell/Powder Room street address or postal code. No local .env files or configured Hostaway credentials were available. No Hostaway requests were made. Resort map queries were not used as addresses. Park City street/ZIP fields remain omitted, so these are not full street addresses.

## 2. Occupancy

All four accommodations now use the same Sleeps stat for QuantitativeValue.value and maxValue: Hygge House 10, Granary 4, The Lowell 8, Powder Room 4. Removed the two-property special case.

Sources: src/data/properties.ts Sleeps stats; Lowell SEO description; src/app/api/hostaway/quote/route.ts CAPACITY (455632: 8, 455633: 4); src/components/booking/RoamsteadBooking.tsx maxGuests map; docs/launch-handoff.md; src/data/places.ts and src/data/seasonal-pages.ts capacity copy. Powder Room facts also explicitly say Sleeps 4 · Studio · 1 Bath. No reviews, offers, priceRange or aggregateRating added.

## 3. Exact Deer Valley copy

- Park City hub, at the end of its second essay paragraph: "Park City is also home to Deer Valley, a separate ski resort in town."
- The Lowell and Powder Room, final location paragraph on each: "Park City is also home to Deer Valley, a separate ski resort in town."
- /park-city/christmas-new-year, What your days can look like: "Park City Mountain is at the base, and Deer Valley is the town's other ski resort."

Uses the task-approved wording. No new proximity or travel-time claim. Midway and Senator copy unchanged. Titles, descriptions and H1s unchanged. Seasonal copy bans retained.

## 4. Seasonal links and indexability

- /properties: two green underlined body links below the collection intro, above the property cards.
- Hygge House and Granary: December in Midway link in the location body.
- The Lowell and Powder Room: Christmas/New Year's link in the location body.
- Existing hub links, seasonal sitemap entries, /book sitemap entry, canonical helpers and robots rules retained.

Links use existing green and underline typography, outside photos. Photo crops and hero markup unchanged. Booking components, checkout URLs/anchors, availability anchors, API routes, lead CTA and lead path unchanged, confirmed by source diff against c9cb23f and booking/lead regression tests. No live bookings or lead submissions performed.

## Verification

- npm ci completed; lockfile unchanged. Installer reported 51 dependency audit findings (1 low, 21 moderate, 26 high, 3 critical); dependency remediation is outside this PR.
- Ran every test file in tests/ except register-ts.mjs and ts-resolver.mjs: 24 files. 21 passed with requested invocations. Existing booking-prefill-widget.test.cjs, early-access.test.cjs and signup-regression.test.cjs failed direct node invocation with ERR_MODULE_NOT_FOUND for @/lib imports under Node v24.15.0; all three passed when rerun with `node --import ./tests/register-ts.mjs tests/<file>`. No test harness or production booking code changed.
- Final npm run build passed compilation, lint, types, and prerendering. Initial build caught the hub's fixed two-paragraph essay type; the sentence was incorporated into its existing second paragraph, retaining that structure.
- Build used only the two approved environment overrides: ROAMSTEAD_SITE_URL=https://www.roamstead-co.com and ROAMSTEAD_LAUNCH_APPROVED=true.
- SEO_RENDERED_HTML=1 checks passed for seo-schema-seasonal-links.test.mjs, seasonal-pages.test.mjs and properties-title.test.mjs.
- Extracted all four VacationRental blocks from built HTML and validated exact address/occupancy objects. Built seasonal, hub, property and /properties pages have www self-canonicals and no noindex. All requested internal links are present in built HTML. Existing titles remain unchanged.
- git diff --check passed. No deployment, settings edits, indexing request, sitemap submission, merge, or preview-share-link creation. Vercel preview readiness is left to the builder.

## Built JSON-LD excerpts

### hygge-house

```json
{
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "30 South 700 East",
    "postalCode": "84049",
    "addressLocality": "Midway",
    "addressRegion": "UT",
    "addressCountry": "US"
  },
  "containsPlace": {
    "occupancy": {
      "@type": "QuantitativeValue",
      "value": 10,
      "maxValue": 10
    }
  }
}
```

### granary

```json
{
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "695 East Main Street, Unit 104",
    "postalCode": "84049",
    "addressLocality": "Midway",
    "addressRegion": "UT",
    "addressCountry": "US"
  },
  "containsPlace": {
    "occupancy": {
      "@type": "QuantitativeValue",
      "value": 4,
      "maxValue": 4
    }
  }
}
```

### lowell

```json
{
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Park City",
    "addressRegion": "UT",
    "addressCountry": "US"
  },
  "containsPlace": {
    "occupancy": {
      "@type": "QuantitativeValue",
      "value": 8,
      "maxValue": 8
    }
  }
}
```

### powder-room

```json
{
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Park City",
    "addressRegion": "UT",
    "addressCountry": "US"
  },
  "containsPlace": {
    "occupancy": {
      "@type": "QuantitativeValue",
      "value": 4,
      "maxValue": 4
    }
  }
}
```

## Files changed

- `src/app/properties/[slug]/page.tsx`
- `src/app/properties/page.tsx`
- `src/data/places.ts`
- `src/data/properties.ts`
- `src/data/seasonal-pages.ts`
- `src/lib/structured-data.ts`
- `tests/hygge-vacation-rental-schema.test.mjs`
- `tests/midway-hub.test.mjs`
- `tests/seasonal-pages.test.mjs`
- `tests/seo-schema-seasonal-links.test.mjs`
- `FINAL.md`
