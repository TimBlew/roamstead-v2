"use client";

import { getImageProps } from "next/image";
import { useLayoutEffect, useRef } from "react";
import { SEASON_EVENT, seasonalImages, type SeasonalMode } from "@/lib/seasonal-theme";

/** Keep the card foreground mounted; only decoded, persistent image layers blend. */
export function GatherRoundImage() {
  const root = useRef<HTMLDivElement>(null);
  const summer = useRef<HTMLDivElement>(null);
  const winter = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const host = root.current!, warm = summer.current!, cold = winter.current!;
    let visible = false;
    let request = 0;
    const decoded = new Map<string, Promise<string>>();

    const update = async () => {
      const id = ++request;
      if (!visible) return;
      const mode: SeasonalMode = document.documentElement.dataset.season === "winter" ? "winter" : "summer";
      const photo = seasonalImages.gather[mode];
      const size = Math.ceil(host.getBoundingClientRect().width);
      const key = `${photo.source}:${size}:${devicePixelRatio}`;
      host.dataset.loading = "true";
      try {
        if (!decoded.has(key)) {
          const image = new Image();
          const { props } = getImageProps({ src: photo.source, alt: photo.alt, width: 675, height: 450, sizes: `${size}px` });
          image.sizes = props.sizes!;
          image.srcset = props.srcSet!;
          image.src = props.src;
          decoded.set(key, image.decode().then(() => image.currentSrc || image.src).catch(error => {
            decoded.delete(key);
            throw error;
          }));
        }
        const source = await decoded.get(key);
        if (id !== request) return;
        // Seed an opaque base on first reveal, including a winter-first visit.
        if (!host.dataset.scene) warm.style.backgroundImage = `url("${source}")`;
        const layer = mode === "winter" ? cold : warm;
        layer.style.backgroundImage = `url("${source}")`;
        // The warm layer stays opaque underneath, including during interrupted fades.
        cold.style.opacity = mode === "winter" ? "1" : "0";
        host.setAttribute("aria-label", photo.alt);
        host.dataset.scene = mode;
        host.dataset.loading = "false";
      } catch {
        // Retain the last successful scene; a later switch can retry the download.
        if (id === request) host.dataset.loading = "error";
      }
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        visible = true;
        host.dataset.ready = "true";
        observer.disconnect();
        void update();
      }
    }, { rootMargin: "150px" });
    observer.observe(host);
    for (const event of [SEASON_EVENT, "resize", "pageshow", "storage"]) window.addEventListener(event, update);
    return () => {
      ++request;
      observer.disconnect();
      for (const event of [SEASON_EVENT, "resize", "pageshow", "storage"]) window.removeEventListener(event, update);
    };
  }, []);

  return <div ref={root} className="seasonal-image seasonal-image--gather" data-ready="false" role="img" aria-label="Welcoming shared spaces at The Lowell">
    <div ref={summer} className="gather-image__layer gather-image__summer" />
    <div ref={winter} className="gather-image__layer gather-image__winter" />
  </div>;
}
