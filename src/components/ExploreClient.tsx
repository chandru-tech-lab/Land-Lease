"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, Map as MapIcon, Search, SlidersHorizontal, X } from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import { DynamicExploreMap } from "@/components/maps/DynamicMaps";
import { SEED_LISTINGS } from "@/lib/seed-data";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { LAND_CATEGORIES, type LandListing } from "@/types/database";

export function ExploreClient() {
  const searchParams = useSearchParams();
  const [listings, setListings] = useState<LandListing[]>(SEED_LISTINGS);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");

  // Filters
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minArea, setMinArea] = useState("");
  const [minDuration, setMinDuration] = useState("");

  useEffect(() => {
    async function fetchListings() {
      setLoading(true);
      if (!isSupabaseConfigured()) {
        setListings(SEED_LISTINGS);
        setLoading(false);
        return;
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from("land_listings")
        .select("*, owner:profiles(*)")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        setListings(data as LandListing[]);
      } else {
        setListings(SEED_LISTINGS);
      }
      setLoading(false);
    }
    fetchListings();
  }, []);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (category && item.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const haystack =
          `${item.title} ${item.state} ${item.district} ${item.village_city} ${item.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (minPrice && item.rent_amount < Number(minPrice)) return false;
      if (maxPrice && item.rent_amount > Number(maxPrice)) return false;
      if (minArea && item.area_value < Number(minArea)) return false;
      if (minDuration && item.max_duration_months < Number(minDuration))
        return false;
      return true;
    });
  }, [listings, category, query, minPrice, maxPrice, minArea, minDuration]);

  function clearFilters() {
    setQuery("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setMinArea("");
    setMinDuration("");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & View Toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Explore Verified Land
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing {filteredListings.length} available{" "}
            {filteredListings.length === 1 ? "parcel" : "parcels"}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 shadow-sm self-start">
          <button
            onClick={() => setViewMode("grid")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-[#065f46] text-white"
                : "text-slate-600 hover:bg-stone-100"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            Grid View
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              viewMode === "map"
                ? "bg-[#065f46] text-white"
                : "text-slate-600 hover:bg-stone-100"
            }`}
          >
            <MapIcon className="h-4 w-4" />
            Map View
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#065f46]" />
            Filter Parcels
          </span>
          {(query || category || minPrice || maxPrice || minArea || minDuration) && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" /> Clear All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Location, district, or keyword..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-3 text-sm focus:border-[#065f46] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-[#065f46] focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {LAND_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min Rent"
              className="w-1/2 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-sm focus:border-[#065f46] focus:bg-white focus:outline-none"
            />
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max Rent"
              className="w-1/2 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-sm focus:border-[#065f46] focus:bg-white focus:outline-none"
            />
          </div>

          <input
            type="number"
            value={minArea}
            onChange={(e) => setMinArea(e.target.value)}
            placeholder="Min Area (units)"
            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-[#065f46] focus:bg-white focus:outline-none"
          />

          <select
            value={minDuration}
            onChange={(e) => setMinDuration(e.target.value)}
            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-[#065f46] focus:bg-white focus:outline-none"
          >
            <option value="">Any Duration</option>
            <option value="12">1+ Year Available</option>
            <option value="36">3+ Years Available</option>
            <option value="60">5+ Years Available</option>
            <option value="120">10+ Years Available</option>
          </select>
        </div>
      </div>

      {/* Results */}
      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
              />
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-slate-800">
              No parcels match your current filters.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try widening your price range or clearing location filters.
            </p>
            <button
              onClick={clearFilters}
              className="mt-4 rounded-xl bg-[#065f46] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <DynamicExploreMap listings={filteredListings} />
        )}
      </div>
    </div>
  );
}
