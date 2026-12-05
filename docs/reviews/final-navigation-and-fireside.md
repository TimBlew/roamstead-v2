# Continuous navigation and synchronized pillar images

## Final photography direction — December 5, 2026

All photography explorations are discontinued. Production mappings and responsive derivatives remain exact: Granary fireplace in winter and Hygge backyard in summer. Unused candidate assets and review pages are removed. No generated Gather artwork ships in this release. Historical exploration is retained only in Git history and private local evidence.

## Navigation diagnosis and correction

Baseline Chromium/WebKit instrumentation found browser View Transition calls on property pages and a named navigation snapshot whose old view was hidden. A new-view snapshot is not the live DOM, even with animation disabled. Meanwhile the CSS-masked inline logo had no paint transition: it displayed only two colors while the background blended through many frames. Overlapping navigation rules also supplied different 160/200/350/700ms palette timings depending on element/route.

Seasonal selection now applies to the persistent live DOM without starting browser View Transitions. Existing property-image decode readiness, request cancellation, preference storage and admin exclusion remain intact. The navigation snapshot rules are removed. Navigation background, logo mask paint, links and booking button use one explicit 700ms cubic-bezier(.4,0,.2,1) CSS palette transition, overriding the legacy link/button rules. The SVG mask URL and live nodes never change. Reversals continue from the current computed paint rather than replacing snapshots. Rendered video frames also revealed a mid-blend contrast dip as the opposite-lightness palettes crossed. A registered, reversible CSS progress value supplies a fine contrast edge to the logo/labels only during that crossing; it is fully transparent at both endpoints. The mask, colors and layout are unchanged. The global reduced-motion policy still removes transitions.

The toggle artwork, dimensions, satin finish, compression and 480ms motion are unchanged. The hero component and 700ms image rule are unchanged. The shared pillar component and synchronized 500ms rule are unchanged. No layout, approved copy, booking/admin logic, analytics or SEO changes.

## Verification

Baseline evidence: `roamstead-gather-review/final-navigation/baseline.json`.
Repeatable frame verification: `scripts/qa/seasonal-navigation.cjs`, with NODE_PATH providing Playwright and axe-core, ROAM_BASE selecting the preview, and ROAM_EVIDENCE selecting output. Optional VERCEL_OIDC_TOKEN is scoped to the exact preview origin.

The navigation suite samples every animation frame in both directions and rapid reversal on homepage/property pages at 1440/390/320 px, in Chromium and WebKit. It asserts persistent visible nodes, unchanged rectangles and mask, multiple intermediate paints, no View Transition calls, exact toggle duration, keyboard focus, persistence and reduced motion. Browser videos and a rendered navigation filmstrip supplement DOM/computed-style evidence. Existing hero and pillar suites verify their approved timings and decoded-image behavior independently.

Physical-device and actual screen-reader checks remain pending; emulated viewports are not physical devices. Production release of these functional refinements is authorized. No reservation or admin write is performed.
