# Gather round image refinement

Review baseline: production main `206117fca785816fadf6db93af74792fb850cad9`. Preview only; no release authorization.

## Selection

- Non-winter: `/images/lowell/dining.jpg` — The Lowell's sunlit communal dining table; directly supports “a table for everyone.” Replaces Hygge's incidental backyard/sauna image.
- Winter: `/listings/lowell-302/living-01.jpg` — The Lowell's shared lounge, deep seating, wood and layered textiles. Its warmth and hospitality are stronger than the previous pale Granary fireplace image. This is a seasonal editorial choice, not a claim that the photo was taken in winter.

Both are existing Roamstead-owned, authorized website assets already used in the property library. No original photography, licensing records, new public uploads, services or storage configuration are added. Existing gallery sources stay unchanged. Next's existing image optimizer serves responsive derivatives selected for the rendered card width and device pixel ratio. Previous Gather Blob derivatives remain available for rollback.

## Interaction

Persistent image layers crossfade over 500 ms with `cubic-bezier(.4,0,.2,1)`. Only the image opacity animates. The foreground remains outside the image component. The selected image is decoded before reveal; initial winter visits receive an opaque base, rapid changes cancel stale reveals, failed downloads retain the current scene and can retry. Only the selected photo is requested initially when near the viewport. Reduced motion uses the established zero-duration policy.

Copy, card dimensions, typography, other cards, 480 ms toggle and 700 ms hero implementation remain unchanged. This branch intentionally excludes the separate social-title PR #41.

## Verification

Local standard production build passed. Automated suite: 80 passed, 5 existing skips, 0 failures. Focused Chromium checks at 1440, 390 and 320 px in both seasons pass, including real intermediate opacity frames, same connected text nodes and geometry, rapid reversals and scoped axe checks. Mobile WebKit, reduced motion, delayed delivery, failed delivery and retry pass. No browser runtime errors observed.

Repeat with `NODE_PATH=<Playwright-and-axe-module-directory> ROAM_BASE=<preview-origin> ROAM_EVIDENCE=<output-directory> node scripts/qa/seasonal-gather.cjs`. Set `BEFORE=1` for unchanged baseline captures. Optional `VERCEL_OIDC_TOKEN` is sent only to the exact preview origin. The script never submits booking writes.

Emulated mobile browser checks are not physical-device verification. Actual screen-reader and physical-device checks remain pending. Review evidence is kept outside the repository to avoid committing generated screenshots/video.
