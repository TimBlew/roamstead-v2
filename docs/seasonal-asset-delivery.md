# Seasonal photography delivery — existing infrastructure assessment

## Recommendation

Keep Vercel's current same-origin static image delivery. Publish only the 18 approved optimized WebP derivatives to an existing public asset CDN, pin their immutable URLs and SHA-256/byte lengths in `config/seasonal-assets.json`, and retrieve/verify them automatically before `next build`. Keep all original masters and licensing/provenance records in the private Dropbox archive. Never commit the seasonal photographs to the public Git repository.

First choice is the already configured Sanity project's asset CDN, subject to confirming existing account upload access and plan allowance. This requires content uploads, not a new storage service or production environment change. The existing CloudFront origin is equally usable if its owner-controlled upload workflow is available; current code provides URLs but does not establish control of that origin. Do not assume that an externally hosted image URL grants storage administration access.

No Blob store has been provisioned, connected or populated. Private authenticated storage is unnecessary for these public website display derivatives. No new paid infrastructure is approved.

## Observed existing infrastructure (2026-12-04)

| Infrastructure | Evidence | Suitability |
| --- | --- | --- |
| Vercel static `/public/images` | Current local image paths, Next Image/WebP setup; primary site delivery | Preserve as the delivery layer. Committing restricted/stock-derived photos to this PUBLIC Git repository is not required or recommended. |
| CloudFront `d2ol7oe51mr4n9.cloudfront.net` | Existing Hygge House/gallery/booking images; only allowed remote image hostname | Reuse if owner upload access is available. No upload integration/control identified in this repository. |
| Sanity `rd3gt2vf`, dataset `production` | Public identifiers configured for development/preview/production; read-only count query returned 0 images, 0 files, 0 properties | Existing project, currently unused scaffold. Asset CDN can hold only optimized derivatives; upload access and account allowance are not yet verified. |
| Vercel Blob | No Roamstead store or linked Blob configuration found | Additional storage is not yet demonstrated necessary. Other account stores belong to other workloads; do not repurpose them silently. |
| Private Dropbox | Original source/provenance archive | Retain originals here. Do not turn Dropbox shared links into a production image CDN. |

Sanity dataset assets are public even if the dataset is private, so upload only website-approved derivatives, never high-resolution originals. Content-hashed URLs make an approved version stable. [Sanity assets](https://www.sanity.io/docs/content-lake/assets), [asset CDN](https://www.sanity.io/docs/apis-and-sdks/asset-cdn).

## Repeatable deployment

`npm run build` runs `assets:prepare`. The downloader verifies existing local bytes or fetches a missing derivative from its manifest-pinned public CDN URL. It permits only the existing CloudFront host, Sanity CDN or public Vercel Blob, sends no credentials, refuses redirects, bounds download size, verifies SHA-256 and installs atomically. Missing sources or corrupt files stop the build; no silent imagery fallback. `NEXT_PUBLIC_ROAMSTEAD_SEASONAL_PHOTOS` is removed.

All preview and production builds use the same code and paths. Visitors still request `/images/seasons/` from the existing site deployment; no new browser connection, runtime authentication, proxy function or re-encoding is added. Eighteen derivatives total **1,499,836 bytes** (1.50 MB decimal); unused alternatives are excluded. Originals remain unchanged outside Git. Website display authorization is recorded; no broader public source redistribution is assumed.

One-time completion: obtain upload access to the existing selected CDN; upload the 18 exact files; add returned immutable URLs to the manifest; build a clean protected preview with no preloaded derivative directory; verify all 18 hashes and responsive requests. Thereafter every deployment prepares its own assets automatically without manual copying or production configuration. New photographs use new immutable URLs/hashes, retaining the prior version for rollback.

## Public vs private Blob if existing CDN access is unavailable

| Option | Delivery implications | Recommendation |
| --- | --- | --- |
| Public Blob | Anonymous derivative URL; can hydrate the build or serve directly. No runtime authentication. | Simpler fallback for public photos, if separately approved. Build hydration preserves current delivery/performance. |
| Private Blob, build-time fetch | Same static website delivery, but adds project authorization/OIDC and environment setup. | No useful confidentiality benefit for files intended to become public website images. |
| Private Blob, runtime proxy | Authenticated storage fetch plus function/proxy delivery, additional operations and transfer. | Avoid for this use case. |

Illustrative incremental rates: storage $0.023/GB-month, transfer $0.05/GB, simple operations $0.40/million, advanced operations $5/million. Public/private storage and operation prices are the same; delivery differs. At 1.50 MB, storage is about **$0.000035/month**. One hundred clean full-bundle builds transfer 0.15 GB: about **$0.0075**, plus about **$0.00072** for 1,800 simple operations. Direct public delivery of 100,000 views averaging 100 KB is 10 GB, about **$0.50 transfer**. CDN/origin charges, plan allowances/credits and region affect the actual bill; these are illustrations, not an account quote or spending approval. Existing static-site delivery charges remain. [Vercel Blob pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing).

## Verified and pending

Verified: local standard build; every approved derivative hash/size; missing/corrupt failure; allowed-source restrictions; credential-free fetch and remote integrity rejection with controlled responses. The protected V3.1 preview served all 18 exact approved byte sequences using existing short-lived access, without sharing changes.

Pending: actual upload access/allowance on the chosen existing CDN, immutable source URLs and a clean build downloading from that real source. The current preview uses the verified local CLI bundle; it proves deployed byte delivery, not clean-source hydration. Do not mark production photography delivery complete until that final test passes.
