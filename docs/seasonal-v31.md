# Seasonal V3.1 targeted closeout

V3 visual baseline: `06eb5549cd1f330aba19156b7c4559f6c70c4052`. Work remains isolated in `codex/seasonal-experience-v1`, draft PR #36. Latest fetched main is `51cdfd6f0081b906904cdf72e31224ab9adde4ff`, already included; PR #39 shield copy is preserved.

The shared property hero now uses a semantic translucent gradient: deep navy support `#253A4C` and Park City Navy `#3D5A75`, with the original stops and opacity. Granary, Hygge House, Lowell and Powder Room adopt it in winter. Summer keeps its original gradient exactly. Senator explicitly retains its original panel. No property copy, layout, typography, image composition or booking logic changed. Other prominent shared brand surfaces already use winter tokens; subtle photographic shade/shadows and independent Senator branding are retained.

Destination photography remains unchanged: there is no readily available authenticated geographic evidence assigning the provisional winter landscapes to Midway or Park City. Additional sourcing does not block this refinement.

See `seasonal-asset-delivery.md` for the implemented direct public Blob architecture and future update workflow. All 18 optimized derivatives were uploaded with explicit public-distribution authorization and verified against approved hashes. Original masters and licensing records stay private in Dropbox; photographs remain outside public Git. The preview-only gate and build-time downloader are removed. Standard builds compile immutable CDN URLs without storage credentials.

## Acceptance evidence

The external focused review folder contains eight before/after hero comparisons, measured photographic contrast, final property token/dimension/copy checks, browser regression data, exact commit and protected preview metadata. V3 remains untouched.

Automated tests include booking, analytics, rendered SEO, hidden events, theme persistence, route isolation and asset integrity. Browser checks use deterministic availability fixtures and block transactional API calls; they do not constitute live payment or live inventory certification. WebKit at a mobile viewport is emulation, not a physical iPhone test. Axe and programmatic accessibility checks are not screen-reader certification.

## Remaining acceptance with Tim

- Real iPhone Safari and Android Chrome: seasonal selector touch use, reload/navigation persistence, portrait/landscape, calendar month/date controls, guest count and booking handoff.
- VoiceOver/Safari and NVDA/Chrome (or equivalent available assistive technology): selector selected-state announcement, calendar navigation/announcements, focus order and visible focus, guest controls and checkout link. Actual assistive-technology operation has not been verified here.
- Authenticated admin smoke check with the authorized admin user; programmatic private-route isolation has passed but is not an authenticated admin session.
- Controlled live booking handoff using approved dates, with no purchase unless separately authorized. Fixture checks preserve date/guest state and URL parameters.

## Release and rollback

1. Complete manual acceptance above and review the recorded direct-CDN delivery/build evidence. Refetch main; reconcile and rerun affected tests if it moves.
2. Obtain explicit Castlehead authorization for production configuration, merge and deployment. Draft PR #36 must remain unmerged until then.
3. On authorization, use the approved immutable public CDN catalog. Verify a clean checkout builds without downloading image files or requiring storage credentials, and verify every served derivative.
4. Merge the reviewed candidate, deploy, then verify homepage/property images, both seasons, booking handoff, SEO/analytics and hidden events. Record the actual production deployment ID before and after release.
5. Roll back by restoring the previously recorded known-good production deployment. Retain its configuration and immutable asset version. Do not promote the V3 preview as a production rollback substitute: it relied on preview-specific photography preparation. If a later asset revision is reverted, restore its manifest and source URL version together.

No Roamstead production merge/deployment/configuration change or client communication is authorized or performed. The separate accidental helper deployment was deleted; the incident and prevention are recorded in `seasonal-asset-delivery.md`.
