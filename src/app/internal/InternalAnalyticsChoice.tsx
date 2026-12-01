"use client";

import { useEffect, useState } from "react";
import { isInternalAnalyticsOptedOut, setInternalAnalyticsOptOut } from "@/lib/analytics-traffic";

export function InternalAnalyticsChoice() {
  const [suppressed, setSuppressed] = useState<boolean | null>(null);
  useEffect(() => { setSuppressed(isInternalAnalyticsOptedOut()); }, []);

  function toggle() {
    const enabled = !suppressed;
    // Consume the URL command so subsequent analytics calls honor the button.
    const url = new URL(window.location.href);
    url.searchParams.delete("rs_analytics");
    window.history.replaceState(window.history.state, "", url);
    setInternalAnalyticsOptOut(enabled);
    setSuppressed(isInternalAnalyticsOptedOut());
  }

  return (
    <div className="space-y-4 rounded border border-[#D8CCC4] bg-[#F4EFEC] p-6">
      <p role="status" aria-live="polite">{suppressed === null ? null : suppressed
        ? "Analytics are suppressed in this browser."
        : "Analytics are not suppressed by this opt-out."}</p>
      <button type="button" disabled={suppressed === null} onClick={toggle}
        className="rounded bg-[#1F3125] px-5 py-3 text-[#FFFCFB] hover:bg-[#4A6E57] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A6E57] disabled:opacity-50">
        {suppressed ? "Resume analytics in this browser" : "Suppress analytics in this browser"}
      </button>
    </div>
  );
}
