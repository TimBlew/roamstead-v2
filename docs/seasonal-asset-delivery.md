# Seasonal photography delivery

The standard `npm run build` runs `assets:prepare` before Next.js. Both preview and eventual production use the same approved image paths and preparation code; the preview-only `NEXT_PUBLIC_ROAMSTEAD_SEASONAL_PHOTOS` switch is removed.

## Private source, public website derivatives

Keep original photography and provenance/licensing records in the owner's private Dropbox archive. Store only the 18 approved, used WebP derivatives in a dedicated **private** Vercel Blob store under an immutable version prefix. Six unused alternate derivatives are excluded. The public Git repository contains only filenames, sizes and SHA-256 digests in `config/seasonal-assets.json`, plus the downloader. No originals, derivatives, credentials or source archive are committed.

At build time, set `ROAMSTEAD_ASSET_BASE_URL` to the private store's version directory and authorize the deployment project with Vercel OIDC (preferred), or provide a build-only `ROAMSTEAD_ASSET_READ_TOKEN`. Never use a `NEXT_PUBLIC_` credential. The downloader permits only private Vercel Blob HTTPS hosts, refuses redirects, limits response size, verifies every digest and writes atomically. Missing assets or integrity/authentication failures stop the build rather than silently falling back to rejected photography. An already verified local bundle can be reused for local development/offline builds.

Next serves the exact approved optimized bytes at `/images/seasons/`; there are no runtime storage requests, additional client scripts or remote image domains. Preview protection covers these derivative paths. On authorized production release they become ordinary website display assets, not downloadable original archives. Retain applicable source licensing records privately; site-use authorization does not authorize public Git redistribution.

## One-time environment setup (authorization required)

1. Create a dedicated private Roamstead store and upload only the manifest-listed files with stable filenames under `v3-approved/` (no random suffix). Verify uploaded bytes against the manifest.
2. Grant the Roamstead project preview-only access. Configure the build-only base URL for the seasonal branch, without changing production settings.
3. Build a clean isolated preview with no uploaded local derivative directory. Verify all 18 files, responsive selections, and protected unauthenticated access. Record the preview and commit.
4. At explicit release authorization, connect production access and configure the same immutable base URL. This is a release prerequisite, not a change made by this assignment.

For subsequent approved photography changes: optimize privately, update hashes and sizes in the manifest, upload a new immutable version directory, review it in a protected preview, then authorize the environment pointer change. Keep the previous version for rollback. Do not overwrite the baseline assets.

## Verification status

V3.1 local verification covers exact approved bytes, missing/corrupt-file failure, credential host restrictions and authenticated-fetch integrity using a controlled test response. Real private-store provisioning and clean remote retrieval remain pending approval of possible storage/transfer charges. This distinction must remain explicit in release evidence.

Reference: https://vercel.com/docs/vercel-blob/private-storage (private access and OIDC).
