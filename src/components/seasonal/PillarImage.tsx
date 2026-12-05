"use client";

import { getImageProps } from "next/image";
import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SEASON_EVENT, seasonalImages, seasonalImageSource, type SeasonalImageSlot, type SeasonalMode } from "@/lib/seasonal-theme";

type Participant = { prepare: (mode: SeasonalMode) => Promise<() => void>; fail: () => void };

/** Decode active cards together, then commit all layers in the same rendering frame. */
function createImageGroup() {
  const participants = new Set<Participant>();
  let version = 0, scheduled = false;
  const update = () => {
    ++version;
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(async () => {
      scheduled = false;
      const request = version;
      const active = [...participants];
      const mode = document.documentElement.dataset.season === "winter" ? "winter" : "summer";
      const prepared = await Promise.allSettled(active.map(image => image.prepare(mode)));
      if (request !== version) return;
      if (prepared.some(result => result.status === "rejected")) {
        // Keep the entire group on its last complete scene. A later interaction retries.
        active.forEach(image => image.fail());
        return;
      }
      prepared.forEach(result => { if (result.status === "fulfilled") result.value(); });
    });
  };
  return { update, register(image: Participant) {
    participants.add(image);
    update();
    return () => { participants.delete(image); update(); };
  } };
}
const ImageGroup = createContext<ReturnType<typeof createImageGroup> | null>(null);

/** Context only: the section's DOM, layout and foreground are unchanged. */
export function PillarImageGroup({ children }: { children: ReactNode }) {
  const [group] = useState(createImageGroup);
  useLayoutEffect(() => {
    for (const event of [SEASON_EVENT, "resize", "pageshow", "storage"]) window.addEventListener(event, group.update);
    return () => { for (const event of [SEASON_EVENT, "resize", "pageshow", "storage"]) window.removeEventListener(event, group.update); };
  }, [group]);
  return <ImageGroup.Provider value={group}>{children}</ImageGroup.Provider>;
}

export function PillarImage({ slot }: { slot: Exclude<SeasonalImageSlot, "collection"> }) {
  const group = useContext(ImageGroup);
  const root = useRef<HTMLDivElement>(null);
  const summer = useRef<HTMLDivElement>(null);
  const winter = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!group) throw new Error("PillarImage requires a PillarImageGroup");
    const host = root.current!, warm = summer.current!, cold = winter.current!;
    const decoded = new Map<string, Promise<string>>();
    const prepare = async (mode: SeasonalMode) => {
      const photo = seasonalImages[slot][mode];
      const size = Math.ceil(host.getBoundingClientRect().width);
      const source = seasonalImageSource(slot, mode, innerWidth);
      const key = `${source}:${size}:${devicePixelRatio}`;
      host.dataset.loading = "true";
      if (!decoded.has(key)) {
        const image = new Image();
        if (slot === "gather") {
          // Existing gallery JPEGs use Next's responsive optimizer. Other pillars
          // retain their approved, optimized mobile/desktop Blob derivatives.
          const { props } = getImageProps({ src: source, alt: photo.alt, width: 675, height: 450, sizes: `${size}px` });
          image.sizes = props.sizes!;
          image.srcset = props.srcSet!;
          image.src = props.src;
        } else image.src = source;
        decoded.set(key, image.decode().then(() => image.currentSrc || image.src).catch(error => {
          decoded.delete(key);
          throw error;
        }));
      }
      const readySource = await decoded.get(key);
      return () => {
        // An opaque base avoids a blank first reveal, including winter-first visits.
        if (!host.dataset.scene) warm.style.backgroundImage = `url("${readySource}")`;
        const layer = mode === "winter" ? cold : warm;
        layer.style.backgroundImage = `url("${readySource}")`;
        cold.style.opacity = mode === "winter" ? "1" : "0";
        host.setAttribute("aria-label", photo.alt);
        host.dataset.scene = mode;
        host.dataset.loading = "false";
      };
    };
    let unregister: (() => void) | undefined;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        host.dataset.ready = "true";
        observer.disconnect();
        unregister = group.register({ prepare, fail: () => { host.dataset.loading = "error"; } });
      }
    }, { rootMargin: "150px" });
    observer.observe(host);
    return () => { observer.disconnect(); unregister?.(); };
  }, [group, slot]);

  return <div ref={root} className={`seasonal-image seasonal-image--${slot}`} data-pillar-image={slot} data-ready="false" role="img" aria-label="Roamstead hospitality and landscapes across the seasons">
    <div ref={summer} className="pillar-image__layer pillar-image__summer" />
    <div ref={winter} className="pillar-image__layer pillar-image__winter" />
  </div>;
}
