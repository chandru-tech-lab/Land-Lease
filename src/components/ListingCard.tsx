import Link from "next/link";
import { CheckCircle2, Droplets, MapPin, Maximize2, Zap } from "lucide-react";
import type { LandListing } from "@/types/database";
import { formatCurrency, formatDuration } from "@/lib/format";

interface ListingCardProps {
  listing: LandListing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const coverImage =
    listing.photos?.[0] ||
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80";

  return (
    <Link
      href={`/lands/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
    >
      <div className="relative h-48 w-full overflow-hidden bg-stone-100">
        <img
          src={coverImage}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {listing.category}
          </span>
          {listing.is_verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#065f46] px-2.5 py-1 text-xs font-medium text-white shadow-sm">
              <CheckCircle2 className="h-3 w-3" />
              Verified
            </span>
          )}
        </div>
        <div className="absolute bottom-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-[#065f46] shadow-sm backdrop-blur-sm">
          {formatCurrency(listing.rent_amount, listing.currency)}
          <span className="font-normal text-slate-500">
            /{listing.billing_cycle === "Monthly" ? "mo" : "yr"}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-[#065f46]">
          {listing.title}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-700" />
          <span className="truncate">
            {listing.village_city ? `${listing.village_city}, ` : ""}
            {listing.district}, {listing.state}
          </span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-stone-100 pt-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-[#065f46]" />
            <span className="font-medium">
              {listing.area_value} {listing.area_unit}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Droplets className="h-3.5 w-3.5 text-sky-600" />
            <span className="truncate">{listing.water_source}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
          <span>
            Lease: {formatDuration(listing.min_duration_months)} –{" "}
            {formatDuration(listing.max_duration_months)}
          </span>
          {listing.electricity && (
            <span className="inline-flex items-center gap-0.5 font-medium text-amber-700">
              <Zap className="h-3 w-3" /> Power
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
