import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BookingPageView } from "@/components/analytics/BookingPageView";
import { RoamsteadBooking } from "@/components/booking/RoamsteadBooking";
import { bookIntro, isGuidedBookingPath } from "@/lib/booking-path";
import { getProperty } from "@/data/properties";

const listingIds: Record<string, number> = {
  "hygge-house": 455635,
  granary: 455631,
  lowell: 455632,
  "powder-room": 455633,
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = getProperty(slug);
  return {
    title: property ? `Book ${property.hero.title} | Roamstead Collective` : "Book a stay | Roamstead Collective",
    alternates: { canonical: `/book/${slug}` },
    robots: { index: false, follow: false },
  };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(listingIds).map((slug) => ({ slug }));
}

export default async function BookingPropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = getProperty(slug);
  const listingId = listingIds[slug];
  if (!property || !listingId) notFound();
  const guidedBooking = isGuidedBookingPath(slug);

  return (
    <div className="min-h-[70vh] bg-bg-canvas">
      <BookingPageView slug={slug} listingId={listingId} pageKind="book" />
      <section className="bg-bg-surface px-[16px] pb-[40px] pt-[28px] md:px-[32px] md:pb-16 md:pt-12">
        <div className="mx-auto max-w-[720px]">
          <Link href="/book#choose-your-stay" className="inline-flex items-center gap-[8px] font-body text-[13px] font-medium text-brand-default transition-colors hover:text-brand-text md:text-[14px]">
            <span aria-hidden="true">←</span> All stays
          </Link>
          <div className="mt-[24px] flex items-center gap-[12px] rounded-[12px] border border-[rgb(var(--tone-default-border))] bg-bg-canvas p-2.5 sm:gap-[16px] md:mt-[32px] md:max-w-[720px] md:p-[12px]">
            <div className="relative h-[66px] w-[88px] shrink-0 overflow-hidden rounded-[7px] bg-[rgb(var(--tone-divider))] sm:h-[82px] sm:w-[118px]">
              <Image src={slug === "hygge-house" ? "https://d2ol7oe51mr4n9.cloudfront.net/user_3JhtTKjJmo2R3mPhsBJElt2FRYV/8d444f85-ede6-407c-ae17-93e38999bdff.jpg" : property.hero.image.src} alt="" fill unoptimized={slug === "hygge-house"} sizes="120px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary md:text-[12px]">Your selected stay</p>
              <h1 className="mt-0.5 font-heading text-[25px] font-medium leading-tight tracking-[-0.04em] text-brand-text sm:text-[30px]">{property.hero.title}</h1>
              <p className="mt-0.5 font-body text-[12px] text-text-secondary sm:text-[13px]">{property.hero.locationLabel.replace(", Utah", "")}</p>
            </div>
          </div>
          <div className="mt-[24px] md:mt-[28px]">
            <p className="font-body text-[12px] font-medium uppercase tracking-[0.1em] text-brand-default">Book direct</p>
            <h2 className="mt-[4px] font-heading text-[35px] font-medium leading-[1.08] tracking-[-0.045em] text-brand-text md:text-[49px]">Plan your stay</h2>
            <p className="mt-[8px] font-body text-[14px] leading-6 text-text-secondary md:text-[16px]">{bookIntro(guidedBooking)}</p>
          </div>
          <div className="mx-auto mt-[16px] max-w-[620px] rounded-[14px] border border-[rgb(var(--tone-default-border))] bg-bg-canvas px-[12px] pb-[20px] pt-[12px] shadow-[0_8px_28px_rgba(41,29,22,0.035)] sm:px-[24px] md:mt-[16px] md:px-[28px] md:pb-[24px] md:pt-[16px]">
            <RoamsteadBooking listingId={listingId} propertySlug={slug} guide={guidedBooking} />
          </div>
          <div className="mt-[20px] flex flex-wrap items-center justify-between gap-[12px]">
            <Link href={`/properties/${slug}`} className="font-body text-[13px] font-medium text-brand-default underline underline-offset-4">
              Explore property details
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
