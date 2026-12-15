import { GA_MEASUREMENT_ID } from "@/lib/google-analytics";

export function AnalyticsDisclosure() {
  return (
    <section className="w-full max-w-[720px] space-y-4 font-body text-[20px] leading-8 tracking-[-0.02em] text-[#6D6057]">
      <h2 className="font-heading text-3xl font-medium text-[#1F3125]">Google Analytics</h2>
      <p>
        We use Google Analytics 4 to measure visits and clicks to the booking step.
        It sets cookies named <code>_ga</code> and <code>{`_ga_${GA_MEASUREMENT_ID.slice(2)}`}</code> in your browser.
      </p>
      <p>We don’t load Google Analytics when your browser sends a Do Not Track or Global Privacy Control signal.</p>
      <p>
        To opt out of Google Analytics across sites, use{" "}
        <a className="underline underline-offset-4" href="https://tools.google.com/dlpage/gaoptout">Google’s Analytics opt-out browser add-on</a>.
      </p>
      <p><a className="underline underline-offset-4" href="https://policies.google.com/privacy">Google’s privacy policy</a></p>
    </section>
  );
}
