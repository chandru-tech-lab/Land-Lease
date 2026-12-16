import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Factory,
  Home as HomeIcon,
  MapPin,
  Search,
  ShieldCheck,
  Sprout,
  Sun,
} from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import { SEED_LISTINGS } from "@/lib/seed-data";
import {
  createServerSupabaseClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import type { LandListing } from "@/types/database";

const CATEGORIES = [
  {
    name: "Agricultural",
    desc: "Irrigated farms, orchards & polyhouse plots",
    icon: Sprout,
  },
  {
    name: "Commercial",
    desc: "Highway yards, retail & logistics hubs",
    icon: Building2,
  },
  {
    name: "Solar/Renewable",
    desc: "High-irradiance tracts for solar & wind",
    icon: Sun,
  },
  {
    name: "Industrial",
    desc: "MIDC/SEZ parcels & manufacturing zones",
    icon: Factory,
  },
  {
    name: "Residential Plot",
    desc: "Long-term residential & villa land leases",
    icon: HomeIcon,
  },
];

async function getFeaturedListings(): Promise<LandListing[]> {
  if (!isServerSupabaseConfigured()) {
    return SEED_LISTINGS;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("land_listings")
      .select("*, owner:profiles(*)")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(6);

    if (error || !data || data.length === 0) {
      return SEED_LISTINGS;
    }
    return data as LandListing[];
  } catch {
    return SEED_LISTINGS;
  }
}

export default async function HomePage() {
  const listings = await getFeaturedListings();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#064e3b] via-[#065f46] to-emerald-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-100 backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Land Titles &bull; Direct Owner Leases
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Lease Verified Land for{" "}
              <span className="text-amber-300">Farming, Solar &amp; Commerce</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base text-emerald-100 sm:text-lg">
              Connect directly with verified landowners. Inspect parcel
              boundaries on OpenStreetMap, calculate transparent lease costs,
              book site visits, and generate digital lease summaries.
            </p>

            {/* Quick Search Bar */}
            <form
              action="/explore"
              method="GET"
              className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <MapPin className="h-5 w-5 shrink-0 text-[#065f46]" />
                <input
                  type="text"
                  name="q"
                  placeholder="Search district, state, or village (e.g. Nashik, Bikaner)"
                  className="w-full py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <select
                name="category"
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-slate-700 focus:outline-none"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#065f46] px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4" />
                Explore Lands
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-emerald-100">
              <Link
                href="/list-land"
                className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200"
              >
                Own land? List it in 5 steps <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-emerald-400">&bull;</span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" /> Zero
                brokerage fees
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Browse by Land Use
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Filter parcels tailored to your agricultural, commercial, or clean
              energy goals.
            </p>
          </div>
          <Link
            href="/explore"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-[#065f46] hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                href={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-all hover:border-emerald-300 hover:shadow-md"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#065f46] group-hover:bg-[#065f46] group-hover:text-white transition-colors">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{cat.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Listings */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Featured Verified Parcels
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Ready-to-lease lands with verified survey numbers and transparent
              terms.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#065f46] hover:underline"
          >
            Explore Map &amp; Grid <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-stone-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900">
              End-to-End Digital Land Leasing
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Built for landowners, agritech operators, logistics companies, and
              renewable developers.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Step 1 &bull; List &amp; Verify
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                Pin Coordinates &amp; Upload Proof
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Landowners complete our 5-step wizard with interactive
                OpenStreetMap pin-picking, infra specs, and ownership proof PDF.
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Step 2 &bull; Explore &amp; Visit
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                Calculate Costs &amp; Book Visits
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Tenants filter by price, area, and category on the map, estimate
                total rent + deposit, and request site visits directly.
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Step 3 &bull; Agree &amp; Print
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                Negotiate &amp; Generate Summary
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Track applications from Inquiry Sent to Active Lease, message
                in-app, and print a Digital Lease Agreement Summary.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
