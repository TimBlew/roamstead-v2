import { readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(resolve(root, 'config/seasonal-assets.json'), 'utf8'));
const destination = resolve(root, 'public/images/seasons');
// Immutable public website derivatives only; originals and credentials stay outside Git.
const allowedHosts = /^(cdn\.sanity\.io|d2ol7oe51mr4n9\.cloudfront\.net|[a-z0-9]+\.public\.blob\.vercel-storage\.com)$/i;
await mkdir(destination, { recursive: true });
for (const asset of manifest.assets) {
  if (!/^[a-z0-9-]+\.webp$/.test(asset.file)) throw new Error('Invalid seasonal asset filename');
  const target = resolve(destination, asset.file);
  const valid = bytes => bytes.length === asset.bytes && createHash('sha256').update(bytes).digest('hex') === asset.sha256;
  let existing;
  try { existing = await readFile(target); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (existing && valid(existing)) continue;
  if (!asset.source) throw new Error(`Approved asset missing or invalid: ${asset.file}. Add its approved immutable public CDN source to config/seasonal-assets.json; see docs/seasonal-asset-delivery.md.`);
  const source = new URL(asset.source);
  if (source.protocol !== 'https:' || !allowedHosts.test(source.hostname) || source.username || source.password || source.port) {
    throw new Error(`Unapproved seasonal asset source: ${asset.file}`);
  }
  const response = await fetch(source, { redirect: 'error', signal: AbortSignal.timeout(30000) });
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
