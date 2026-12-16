"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  MessageSquare,
  PlusCircle,
} from "lucide-react";
import { ApplicationThread } from "@/components/ApplicationThread";
import { LeaseAgreementModal } from "@/components/LeaseAgreementModal";
import { formatCurrency, formatDuration } from "@/lib/format";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  ApplicationStatus,
  LandListing,
  LeaseApplication,
} from "@/types/database";

export default function LandownerDashboardPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<LandListing[]>([]);
  const [applications, setApplications] = useState<LeaseApplication[]>([]);
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [agreementApp, setAgreementApp] = useState<LeaseApplication | null>(
    null
  );

  async function loadDashboard() {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setUserId(user.id);

    const [{ data: myListings }, { data: myApps }] = await Promise.all([
      supabase
        .from("land_listings")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("lease_applications")
        .select(
          "*, listing:land_listings(*), tenant:profiles!lease_applications_tenant_id_fkey(*), owner:profiles!lease_applications_owner_id_fkey(*)"
        )
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    if (myListings) setListings(myListings as LandListing[]);
    if (myApps) setApplications(myApps as LeaseApplication[]);
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function updateApplicationStatus(
    appId: string,
    status: ApplicationStatus,
    visitDate?: string,
    proposedRent?: number
  ) {
    const supabase = createClient();
    const payload: Record<string, unknown> = { status };
    if (visitDate !== undefined) payload.preferred_visit_date = visitDate || null;
    if (proposedRent !== undefined) payload.proposed_rent = proposedRent;

    await supabase.from("lease_applications").update(payload).eq("id", appId);
    await loadDashboard();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
        Loading Landowner Hub...
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Landowner Hub Requires Sign-In
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to manage your land listings, view analytics, and approve
          lease requests.
        </p>
        <Link
          href="/auth/login?next=/dashboard/landowner"
          className="mt-5 inline-block rounded-xl bg-[#065f46] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const totalViews = listings.reduce((acc, l) => acc + (l.views_count || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Landowner Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track parcel views, schedule site visits, and finalize lease terms.
          </p>
        </div>
        <Link
          href="/list-land"
          className="inline-flex items-center gap-2 rounded-xl bg-[#065f46] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-900 self-start"
        >
          <PlusCircle className="h-4 w-4" />
          List New Land
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">
            My Listings
          </div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            {listings.length}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">
            Total Views
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#065f46]">
            {totalViews}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">
            Lease Inquiries
          </div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            {applications.length}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">
            Active Leases
          </div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700">
            {applications.filter((a) => a.status === "Active Lease").length}
          </div>
        </div>
      </div>

      {/* My Listings */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Your Land Parcels</h2>
        {listings.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            You haven&apos;t listed any land yet.{" "}
            <Link href="/list-land" className="text-[#065f46] font-semibold">
              Create your first listing
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Parcel</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Rent</th>
                  <th className="py-2.5 pr-4">Views</th>
                  <th className="py-2.5 pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {listings.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      <Link
                        href={`/lands/${l.id}`}
                        className="hover:text-[#065f46]"
                      >
                        {l.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{l.category}</td>
                    <td className="py-3 pr-4 font-medium text-[#065f46]">
                      {formatCurrency(l.rent_amount, l.currency)}/
                      {l.billing_cycle === "Monthly" ? "mo" : "yr"}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> {l.views_count}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          l.status === "published"
                            ? "bg-emerald-100 text-[#065f46]"
                            : l.status === "pending_verification"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-stone-100 text-slate-700"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Incoming Lease Requests */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Incoming Lease Requests &amp; Negotiations
        </h2>
        {applications.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No lease inquiries received yet.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {applications.map((app) => (
              <div
                key={app.id}
                className="rounded-xl border border-stone-200 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {app.listing?.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      Applicant:{" "}
                      <strong className="text-slate-700">
                        {app.tenant?.full_name || app.tenant?.email || "Tenant"}
                      </strong>{" "}
                      &bull; Duration:{" "}
                      {formatDuration(app.proposed_duration_months)} &bull;
                      Proposed Rent:{" "}
                      <strong className="text-[#065f46]">
                        {formatCurrency(
                          app.proposed_rent,
                          app.listing?.currency || "INR"
                        )}
                      </strong>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-[#065f46]">
                    {app.status}
                  </span>
                </div>

                {app.message && (
                  <p className="rounded-lg bg-stone-50 p-2.5 text-xs text-slate-700">
                    &ldquo;{app.message}&rdquo;
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    onClick={() =>
                      updateApplicationStatus(
                        app.id,
                        "Site Visit Scheduled",
                        app.preferred_visit_date ||
                          new Date().toISOString().slice(0, 10)
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50 cursor-pointer"
                  >
                    <Calendar className="h-3.5 w-3.5" /> Schedule Site Visit
                  </button>
                  <button
                    onClick={() => updateApplicationStatus(app.id, "Approved")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-[#065f46] hover:bg-emerald-200 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve Terms
                  </button>
                  <button
                    onClick={() =>
                      updateApplicationStatus(app.id, "Active Lease")
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#065f46] px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900 cursor-pointer"
                  >
                    Mark Active Lease
                  </button>
                  <button
                    onClick={() =>
                      setOpenThreadId(openThreadId === app.id ? null : app.id)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Messages
                  </button>
                  <button
                    onClick={() => setAgreementApp(app)}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer ml-auto"
                  >
                    <FileText className="h-3.5 w-3.5" /> Lease Summary
                  </button>
                </div>

                {openThreadId === app.id && (
                  <ApplicationThread
                    applicationId={app.id}
                    currentUserId={userId}
                  />
                )}
              </div>
            ))}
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
