# Seasonal experience V1 — preview only

Two public modes (Winter and Summer, including spring/fall), backed by four typed seasonal entries. Original seasonal branding remains unverified. Existing Roamstead logos, typography and colors are reused unchanged; these treatments are provisional, not approved seasonal palettes.

## Architecture

`src/lib/seasonal-theme.ts` owns mode/asset mappings and a proposed America/Denver winter window, November 15 inclusive through April 14. Explicit `rs_season_v1` localStorage preference overrides the calendar. The same resolver runs before paint and in tests; invalid or denied storage has a safe fallback. When persistence is blocked, switching remains usable in the current document. Back/forward restoration and cross-tab changes synchronize the selector. No cookies, visitor identifiers, theme URLs or analytics events are added.

Native buttons have pressed state, visible labels, 44px targets and focus indicators. Mobile gets a second navigation row to preserve booking and property links. Reduced motion disables animation; View Transitions progressively enhance the selected hero crossfade. Switching changes presentation without routing or remounting forms.

Public semantic tokens cover surfaces, shared cards, page shells and footer. Admin/booking integration source, availability, checkout, attribution, suppression, SEO and seasonal event expiry remain unchanged. Events remain visible regardless of theme choice. Small contrast, link-target and carousel-label fixes address accessibility findings on affected public components.

## Asset and deployment boundary

This repository is public. **Unapproved client photographs and private discovery evidence are deliberately excluded from Git.** Ordinary Git previews use existing site photography. An authenticated CLI preview may include the private local bundle by building with `NEXT_PUBLIC_ROAMSTEAD_SEASONAL_PHOTOS=client-preview`. This flag is build-scoped, not a production environment change. Do not enable it without the six local derivatives and existing deployment authentication. `.vercelignore` intentionally includes the locally supplied derivatives; `.gitignore` prevents adding them to this public repository.

Private preview derivative manifest:

| Client source | Local files | Placement |
| --- | --- | --- |
| IMG_2548.jpg | `public/images/seasons/winter-{1600,2400,mobile}.webp` | Winter homepage |
| IMG_2123.jpg | `public/images/seasons/summer-{1600,2400,mobile}.webp` | Spring/Summer/Fall homepage |

Desktop dimensions 1600×900 / 2400×1350; mobile 800×1000. WebP quality 82; orientation normalized and centered crops, no grading. Master sources remain outside Git and unchanged. Responsive CSS requests only the active hero, loading the other only on explicit selection. No new stock assets or generated representations of properties.

The private creative review package contains original source records, content hashes, contact sheet, exact searches, full photographic review, screenshot manifest and production brief. Geographic accuracy, usage rights, original four-theme brand packages, seasonal boundaries and final creative treatment need review before release.

## Verification

Run `node --import ./tests/register-ts.mjs --test tests/*.mjs tests/*.cjs`, then a production-mode build. Existing rendered SEO tests support `SEO_RENDERED_HTML=1` after the build completes. The optional `scripts/qa/seasonal-browser.cjs` requires Playwright and axe-core from a QA environment (not new app dependencies), and a local production server on port 4310. It blocks external writes, stubs availability and captures both modes at 1440/390px, with a 320px reduced-motion/storage-denial check. It never follows the checkout link. Fixed December 2026 booking fixtures should be refreshed for future runs.

A production build and protected preview do not constitute acceptance or release authorization. Production merge/deploy remains explicitly out of scope. Rollback is a code revert with no data migration; the saved theme preference becomes inert in baseline code. The theme resolver/selector are future Feature Library candidates after acceptance.
