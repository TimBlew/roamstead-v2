import { readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(resolve(root, 'config/seasonal-assets.json'), 'utf8'));
const destination = resolve(root, 'public/images/seasons');
const base = process.env.ROAMSTEAD_ASSET_BASE_URL;
const token = process.env.ROAMSTEAD_ASSET_READ_TOKEN || process.env.VERCEL_OIDC_TOKEN;
if (base && (!/^https:\/\/[a-z0-9]+\.private\.blob\.vercel-storage\.com\//i.test(base) || !token)) {
  throw new Error('Seasonal asset source requires a private Vercel Blob HTTPS URL and build-only credentials.');
}
await mkdir(destination, { recursive: true });
for (const asset of manifest.assets) {
  if (!/^[a-z0-9-]+\.webp$/.test(asset.file)) throw new Error('Invalid seasonal asset filename');
  const target = resolve(destination, asset.file);
  const valid = bytes => bytes.length === asset.bytes && createHash('sha256').update(bytes).digest('hex') === asset.sha256;
  let existing;
  try { existing = await readFile(target); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (existing && valid(existing)) continue;
  if (!base) throw new Error(`Approved asset missing or invalid: ${asset.file}. Configure ROAMSTEAD_ASSET_BASE_URL and private build access; see docs/seasonal-asset-delivery.md.`);
  const response = await fetch(new URL(asset.file, base.endsWith('/') ? base : `${base}/`), {
    headers: { Authorization: `Bearer ${token}` }, redirect: 'error', signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Seasonal asset fetch failed (${response.status}): ${asset.file}`);
  // Bound the download to the pinned derivative size, even without Content-Length.
  const chunks = []; let length = 0;
  for await (const chunk of response.body) {
    length += chunk.length;
    if (length > asset.bytes) throw new Error(`Oversized seasonal asset: ${asset.file}`);
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  if (!valid(bytes)) throw new Error(`Seasonal asset integrity mismatch: ${asset.file}`);
  const temporary = `${target}.${process.pid}.tmp`;
  try { await writeFile(temporary, bytes); await rename(temporary, target); }
  finally { await rm(temporary, { force: true }); }
}
console.log(`Verified ${manifest.assets.length} approved seasonal derivatives (${manifest.version}).`);
