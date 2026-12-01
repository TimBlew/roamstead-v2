import type { Metadata } from "next";
import { InternalAnalyticsChoice } from "./InternalAnalyticsChoice";

export const metadata: Metadata = {
  title: "Internal analytics opt-out",
  robots: { index: false, follow: false },
};

export default function InternalPage() {
  return (
    <main className="min-h-screen bg-[#FFFCFB] px-6 py-24 font-body text-[#1F3125]">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="font-heading text-4xl">Analytics opt-out for internal and QA use</h1>
        <p>This page is for Roamstead and Castlehead operators. It turns off Vercel Analytics page views and custom booking events in this browser.</p>
        <InternalAnalyticsChoice />
        <p className="text-[#6D6057]">Visiting any page with ?rs_analytics=internal also suppresses analytics in this browser. Visiting with ?rs_analytics=off resumes them.</p>
      </div>
    </main>
  );
}
