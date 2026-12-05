# Paired homepage hero

The accepted comparison baseline is `0962dd905bc7201f2d278637b78b04b8af83234b`. The warm-season photograph, approved copy, layout, CTA placement and centered navigation are preserved. Only the homepage winter image and seasonal transition are refined. Existing property/destination/collection images retain their prior selections.

## Image provenance and delivery

The winter counterpart is an AI-derived editorial interpretation of the approved warm-season photograph, not a verified documentary winter photograph. Its alt text explicitly identifies it as an editorial interpretation. No exact-location claim is attached to the transformed scene. Mountain skyline, camera framing, central clearing and foreground structure were used as registration anchors; natural snow, muted vegetation and restrained warm light provide the winter treatment.

The approved warm-season URLs are unchanged. Three optimized winter derivatives (`winter-paired-mobile.webp`, `winter-paired-1600.webp`, `winter-paired-2400.webp`) use the existing public photography store and `seasonal/paired-hero-v1/HASH-…` immutable URLs with one-year caching. Sizes: 68,662 / 209,858 / 308,382 bytes. Desktop crops remain 1600×900 and 2400×1350; mobile remains a centered 640×800 crop. The catalog retains all 18 previous URLs for existing slots and rollback, plus these three derivatives. The previous 2400px winter image is retained solely for rollback.

Only display derivatives are public. The generated master and generation provenance remain in the private local review assets, outside the Git repository; original supplied photography and licensing records remain in Dropbox. No new service or infrastructure is introduced. Follow `seasonal-asset-delivery.md` for future immutable uploads and hash verification. A standard Git build needs no local image preparation or Blob credentials.

## Interaction

Before hydration, CSS chooses only the active season's responsive hero. On mount the backdrop freezes that selection in two persistent layers. The alternate image is requested only after a seasonal choice, decoded before display, then blended over 700ms. The warm layer remains opaque underneath the winter layer. Interrupted transitions reverse from their current opacity; stale downloads cannot override a newer choice. Failed downloads retain the last complete landscape and a later choice retries. Resizing requests only the selected responsive derivative.

The homepage preference and navigation state change immediately, without taking a whole-page View Transition snapshot. Existing copy and CTA nodes remain mounted, visible and stationary. Navigation, CTA colors and page surfaces ease with the hero; the centered toggle retains its 320ms slide. Other routes retain their existing transition behavior. The fixed hero shade protects text contrast across both photographs and intermediate blends, with no seasonal shade animation. Reduced motion removes all transition durations while retaining decode-before-display to prevent blank frames.

## Verification

Run the usual production build and automated tests, then `scripts/qa/seasonal-browser.cjs` for full seasonal/booking regression and `scripts/qa/seasonal-hero.cjs` for image-budget, frame continuity, rapid reversal, keyboard, reduced motion, slow/failed delivery, retry and WebKit checks. The hero script supports `ROAM_BASE` and `ROAM_EVIDENCE`; optional preview OIDC headers are scoped to the preview origin. It does not submit booking writes.

Mobile browser emulation is not physical-device verification. Final physical-device and assistive-technology acceptance remains separate. This candidate is for protected-preview review only; no production merge or deployment is authorized.
