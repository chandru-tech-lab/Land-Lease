"use client";

import dynamic from "next/dynamic";

export const DynamicLocationPickerMap = dynamic(
  () => import("./LocationPickerMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full items-center justify-center rounded-xl border border-stone-200 bg-stone-100 text-sm text-slate-500">
        Loading interactive map picker...
      </div>
    ),
  }
);

export const DynamicExploreMap = dynamic(() => import("./ExploreMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[580px] w-full items-center justify-center rounded-2xl border border-stone-200 bg-stone-100 text-sm text-slate-500">
      Loading OpenStreetMap view...
    </div>
  ),
});

export const DynamicListingDetailMap = dynamic(
  () => import("./ListingDetailMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] w-full items-center justify-center rounded-2xl border border-stone-200 bg-stone-100 text-sm text-slate-500">
        Loading parcel map...
      </div>
    ),
  }
);
