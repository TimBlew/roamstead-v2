# Homepage pillar photography and coordinated crossfades

Preview-only creative review. Production baseline: `206117fca785816fadf6db93af74792fb850cad9` (PR #40). Latest main was fetched before preparation; social-sharing PR #41 remains open and is deliberately excluded until approved and merged.

## Photography

- Gather round, non-winter: existing `/images/lowell/dining.jpg` — The Lowell's sunlit communal table.
- Gather round, winter: approved `/images/editorial/gather-winter-fireside-v1.webp` — Fireside conversation, generated editorial artwork; not an actual Roamstead property interior. See `final-navigation-and-fireside.md` for provenance.
- Four seasons, no off-season: approved `activity-summer` / `activity-winter` Blob derivatives, unchanged.
- Local by nature: approved `nature-summer` / `nature-winter` Blob derivatives, unchanged.

No original photography, new uploads, licensing records, services or storage configuration added. Gather uses the existing Next responsive image optimizer. Other pillars retain the approved mobile/desktop Blob delivery and crops. Old Gather Blob files remain available for rollback.

## Shared interaction

`PillarImage` replaces the Gather-only implementation. `PillarImageGroup` adds React context without adding DOM. Lazy intersection registers cards as they approach the viewport; only the selected seasonal source loads initially. Decoded images are cached, and all registered cards wait for one another before committing in the same rendering frame. Every image uses a 500 ms opacity transition with `cubic-bezier(.4,0,.2,1)`.

The warm layer remains opaque underneath. Initial winter reveal receives an opaque base. A slow or failed image keeps the entire group on its last complete scene, avoiding stagger and blank transitions. Failed sources can retry; a newer interaction invalidates pending reveals. Cached reversals start from the current CSS opacity. Reduced motion uses the existing zero-duration policy.

Headings and body copy are outside the image component and remain mounted, visible and stationary. Other sections, card dimensions, typography, approved copy, 480 ms toggle and 700 ms hero are unchanged.

## Verification

Standard production build passed. Automated suite: 80 passed, 5 existing skips, 0 failures.

Run `NODE_PATH=<Playwright-and-axe-module-directory> ROAM_BASE=<preview-origin> ROAM_EVIDENCE=<directory> node scripts/qa/seasonal-pillars.cjs`. Optional `VERCEL_OIDC_TOKEN` is restricted to the exact preview origin. Checks cover both seasons at desktop/mobile widths, synchronized intermediate opacity frames across three cards, stable six text nodes and geometry, selected-season-only initial loading, lazy loading, rapid reversal, cancellation during an outstanding download, delayed/failed-image group retention and retry, reduced motion, scoped axe and mobile WebKit. Recordings show all three cards together. No booking/admin writes are made.

Physical-device and actual screen-reader checks remain pending. Review evidence stays outside Git. No production release is authorized.
