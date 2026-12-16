"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, FileText, MessageSquare } from "lucide-react";
import { ApplicationThread } from "@/components/ApplicationThread";
import { LeaseAgreementModal } from "@/components/LeaseAgreementModal";
import { ListingCard } from "@/components/ListingCard";
import { formatCurrency, formatDuration } from "@/lib/format";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { LeaseApplication, SavedLand } from "@/types/database";

const PIPELINE_STEPS = [
  "Inquiry Sent",
  "Site Visit Scheduled",
  "Approved",
  "Active Lease",
];

export default function TenantDashboardPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<LeaseApplication[]>([]);
  const [savedLands, setSavedLands] = useState<SavedLand[]>([]);
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [agreementApp, setAgreementApp] = useState<LeaseApplication | null>(
    null
  );

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);

      const [{ data: apps }, { data: saved }] = await Promise.all([
        supabase
          .from("lease_applications")
          .select(
            "*, listing:land_listings(*), tenant:profiles!lease_applications_tenant_id_fkey(*), owner:profiles!lease_applications_owner_id_fkey(*)"
          )
          .eq("tenant_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("saved_lands")
          .select("*, listing:land_listings(*, owner:profiles(*))")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ]);

      if (apps) setApplications(apps as LeaseApplication[]);
      if (saved) setSavedLands(saved as SavedLand[]);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
        Loading Tenant Hub...
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Tenant Hub Requires Sign-In
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to track your lease applications, message landowners, and
          download lease agreements.
        </p>
        <Link
          href="/auth/login?next=/dashboard/tenant"
          className="mt-5 inline-block rounded-xl bg-[#065f46] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Tenant Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track application status, message landowners, and manage saved parcels.
        </p>
      </div>

      {/* Applications */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Your Lease Applications
        </h2>
        {applications.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No lease requests submitted yet.{" "}
            <Link href="/explore" className="font-semibold text-[#065f46]">
              Explore available land
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 space-y-5">
            {applications.map((app) => {
              const currentIdx = PIPELINE_STEPS.indexOf(app.status);
              return (
                <div
                  key={app.id}
                  className="rounded-xl border border-stone-200 p-4 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/lands/${app.listing_id}`}
                        className="text-base font-bold text-slate-900 hover:text-[#065f46]"
                      >
                        {app.listing?.title || "Land Parcel"}
                      </Link>
                      <div className="text-xs text-slate-500">
                        Duration: {formatDuration(app.proposed_duration_months)}{" "}
                        &bull; Proposed Rent:{" "}
                        <strong className="text-[#065f46]">
                          {formatCurrency(
                            app.proposed_rent,
                            app.listing?.currency || "INR"
                          )}
                        </strong>
                        {app.preferred_visit_date && (
                          <> &bull; Visit: {app.preferred_visit_date}</>
                        )}
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-[#065f46]">
                      {app.status}
                    </span>
                  </div>

                  {/* Pipeline Progress */}
                  <div className="grid grid-cols-4 gap-2">
                    {PIPELINE_STEPS.map((label, idx) => {
                      const active = currentIdx >= idx;
                      return (
                        <div key={label} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              active ? "bg-[#065f46]" : "bg-stone-200"
                            }`}
                          />
                          <div
                            className={`text-[11px] font-medium ${
                              active ? "text-[#065f46]" : "text-slate-400"
                            }`}
                          >
                            {label}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        setOpenThreadId(openThreadId === app.id ? null : app.id)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Inquiry Thread
                    </button>
                    <button
                      onClick={() => setAgreementApp(app)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Download / Print Lease Summary
                    </button>
                  </div>

                  {openThreadId === app.id && (
                    <ApplicationThread
                      applicationId={app.id}
                      currentUserId={userId}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Lands */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-[#065f46]" />
          <h2 className="text-lg font-bold text-slate-900">Saved Parcels</h2>
        </div>
        {savedLands.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-slate-500">
            No saved lands yet. Bookmark parcels from the Explore page.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedLands.map(
              (s) =>
                s.listing && (
                  <ListingCard key={s.id} listing={s.listing} />
                )
            )}
          </div>
        )}
      </section>

      {agreementApp && (
        <LeaseAgreementModal
          application={agreementApp}
          onClose={() => setAgreementApp(null)}
        />
      )}
    </div>
  );
}
