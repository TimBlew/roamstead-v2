import manifest from "../../config/seasonal-assets.json" with { type: "json" };

/** Public display derivatives only. Upload verification and provenance live outside the runtime. */
const sources: Record<string, string> = Object.fromEntries(manifest.assets.map(asset => [asset.file, asset.source]));
export const seasonalAssetOrigin = new URL(manifest.assets[0].source).origin;
export function seasonalAssetSource(file: string): string {
  const source = sources[file];
  if (!source) throw new Error(`Unregistered seasonal derivative: ${file}`);
  return source;
}
