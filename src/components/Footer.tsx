import Link from "next/link";
import { MapPin, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-stone-200 bg-stone-50 text-slate-600 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#065f46] text-white">
                <MapPin className="h-4 w-4" />
              </span>
              <span className="text-lg font-bold text-slate-900">
                Terra<span className="text-[#065f46]">Lease</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm text-slate-500">
              Transparent, verified land leasing for agricultural, commercial,
              industrial, and renewable energy projects. Powered by open-source
              mapping and direct owner-tenant agreements.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Marketplace
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/explore" className="hover:text-[#065f46]">
                  Explore All Lands
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?category=Agricultural"
                  className="hover:text-[#065f46]"
                >
                  Agricultural Plots
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?category=Solar/Renewable"
                  className="hover:text-[#065f46]"
                >
                  Solar &amp; Renewable
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?category=Commercial"
                  className="hover:text-[#065f46]"
                >
                  Commercial Yards
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/list-land" className="hover:text-[#065f46]">
                  List Your Land
                </Link>
              </li>
              <li>
                <Link href="/dashboard/landowner" className="hover:text-[#065f46]">
                  Landowner Hub
                </Link>
              </li>
              <li>
                <Link href="/dashboard/tenant" className="hover:text-[#065f46]">
                  Tenant Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 hover:text-[#065f46]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Verification
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-stone-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} TerraLease. Built with OpenStreetMap &amp; Supabase.</p>
          <p>100% Free-Tier Stack &bull; No Paid API Keys</p>
        </div>
      </div>
    </footer>
  );
}
