"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { trackRoamsteadEvent } from "@/lib/analytics";

export type SeasonalCardPlacement = "home_featured" | "home_list" | "properties" | "property" | "place" | "seasonal";

export function SeasonalCardLink({ path, placement, className, style, children }: {
  path: string;
  placement: SeasonalCardPlacement;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return <Link href={path} className={className} style={style} onClick={() => {
    trackRoamsteadEvent("seasonal_card_click", { target_path: path, placement });
  }}>{children}</Link>;
}
