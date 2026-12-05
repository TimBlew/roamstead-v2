# Roamstead public photography workflow

## Architecture

The initial 18 approved optimized WebP derivatives (1,499,836 bytes total) are served directly from the dedicated public Vercel Blob store `roamstead-public-photography` (`store_A11jnyPWklkIkOae`, `iad1`). No additional service, subscription or plan upgrade is introduced. Originals and applicable licensing/provenance records remain private in the supplied Dropbox archive. Tim confirmed ownership/website use of all supplied photography and explicitly authorized public CDN distribution of these 18 derivatives. No broader source redistribution is assumed.

`config/seasonal-assets.json` is the catalog: filename, size, SHA-256 and the exact returned public URL. URLs contain the `seasonal/v3-approved/` version path and file digest. A returned suffix is retained verbatim; never reconstruct a URL. Responses are `image/webp` with `Cache-Control: public, max-age=31536000`. Files are treated as immutable: upload new versions rather than overwriting published paths.

`src/lib/seasonal-assets.ts` resolves catalog URLs. Responsive CSS still selects the same approved mobile/desktop crops and only the active season. Existing below-fold lazy loading and season-switch decoding are retained. A preconnect warms the exact CDN origin. There is no runtime SDK, proxy, second encoding pass, asset fetch at build time or preview photography switch. Standard `npm run build` is simply `next build`; clean Git builds require neither local derivatives nor storage credentials. Sanity is excluded from seasonal delivery.

Only development has an OIDC store connection for authorized maintainer uploads. Preview and production require no Blob credentials or connection. Public image URLs are accessible independently of preview authentication, as authorized. No website production configuration was changed.

The paired homepage hero adds three derived winter display files under `seasonal/paired-hero-v1/`; the original 18 URLs remain intact. See `seasonal-hero-transformation.md` for provenance, sizes, loading behavior and rollback scope.

## Updating photographs

1. Choose approved imagery from the private archive. Record its source, rights/provenance reference, geographic accuracy, placement and alt text privately. Preserve any stock license restrictions and existing records. Never upload high-resolution originals or license documents to this public store.
2. Produce only needed WebP derivatives, preserving agreed crops and dimensions. The current homepage uses 640×800 mobile, 1600×900 and 2400×1350 desktop; pillar slots use their existing 240×240/800×552 derivatives. Verify dimensions and bytes before upload. Keep unused alternatives outside the public store.
3. Authenticate as an authorized maintainer in the linked Roamstead project. Refresh development credentials with `vercel env pull .env.local --environment development --yes`. This ignored local file must never be committed or printed. Use the normal Blob subcommand directly; **do not use `vercel env run` to launch an upload helper**. Remove temporary credential files after use.
4. Upload each derivative to a new version/hash path. Example (replace placeholders with approved values):

   ```sh
   vercel blob put /absolute/path/photo.webp --access public --pathname seasonal/v4/HASH-photo.webp --cache-control-max-age 31536000 --content-type image/webp
   ```

   Use an OIDC-capable CLI; upload verification for V3.1 used Vercel CLI 63.1.2. Do not pass `--allow-overwrite`; accept and retain the exact returned URL. Do not expose upload credentials to the website, install a client upload endpoint or connect production merely to display public files.
5. Fetch the public URL without authentication; verify status, MIME, cache policy, dimensions, byte length and SHA-256 against the local approved derivative. Update the catalog in a draft PR only after successful verification. The public catalog contains derivative metadata, not private originals or license records.
6. Run catalog/season tests, a clean standard build, protected-preview browser checks and cold-cache mobile measurements. Verify first-paint active hero, mobile/desktop breakpoints, toggling, below-fold loading, error handling and booking-state preservation. Obtain creative approval before release.
7. Retain prior approved URLs for rollback. Rollback restores the catalog/commit and prior deployment; do not delete or overwrite assets referenced by released versions. Review unused-version deletion separately. Use the same store/catalog pattern for future photography when touched, without an unnecessary wholesale migration of existing static images.

## Verification and boundaries

The upload receipt records all 18 public GETs matching the approved hashes/lengths, plus MIME and cache headers. Store inventory confirms exactly 18 files and the expected total size. No originals or six unused alternate derivatives were uploaded; no photographs entered the public Git repository. Detailed clean Git-build, browser and controlled-network results are recorded in the final release report.

Operational incident: a newer CLI `env run` invocation unexpectedly created a separate helper project/deployment. It contained the upload script, not credentials or source photographs. The unintended project was immediately deleted and its API subsequently returned 404. Roamstead's production project/configuration was not changed. Automatic approval review blocked retrying that runner. Uploads instead used explicit local Node execution with temporary development credentials; the temporary credential file was deleted. The safe direct Blob command above avoids that path. A transient build may have consumed account usage; no claim of zero usage from that incident is made.

No production merge or deployment is authorized. Final release still requires Castlehead acceptance and the documented physical-device/assistive-technology checks.
