import type { Metadata } from "next";
import { AnalyticsDisclosure } from "@/components/privacy/AnalyticsDisclosure";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Roamstead uses Google Analytics 4 and how to opt out.",
};

export default function PrivacyPage() {
  return (
    <div className="flex flex-col items-center gap-6 bg-[#FFFCFB] px-6 py-16">
      <h1 className="text-center font-heading text-[44px] font-medium leading-[48px] tracking-[-0.04em] text-[#1F3125] md:text-[64px] md:leading-[72px]">
        Privacy
      </h1>
      <AnalyticsDisclosure />
    </div>
  );
}
