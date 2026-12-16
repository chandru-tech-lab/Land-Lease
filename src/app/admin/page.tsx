"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { LandListing, Profile } from "@/types/database";

export default function AdminVerificationPage() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [listings, setListings] = useState<LandListing[]>([]);

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "";

  async function loadQueue() {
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

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    const isAdmin =
      (profile as Profile | null)?.role === "admin" ||
      (Boolean(adminEmail) &&
        user.email?.toLowerCase() === adminEmail.toLowerCase());

    setAuthorized(Boolean(isAdmin));

    if (isAdmin) {
      const { data } = await supabase
        .from("land_listings")
        .select("*, owner:profiles(*)")
        .order("created_at", { ascending: false });
      if (data) setListings(data as LandListing[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadQueue();
  }, []);

  async function toggleVerification(
    listingId: string,
    approve: boolean
  ) {
    const supabase = createClient();
    await supabase
      .from("land_listings")
      .update({
        is_verified: approve,
        status: approve ? "published" : "rejected",
      })
      .eq("id", listingId);
    await loadQueue();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-500">
        Checking admin permissions...
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-amber-700" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Admin Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in with your configured admin email (
          <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded">
            NEXT_PUBLIC_ADMIN_EMAIL
          </code>
          ) or a profile with <code className="text-xs">role = &apos;admin&apos;</code>.
        </p>
        <Link
          href="/auth/login?next=/admin"
          className="mt-5 inline-block rounded-xl bg-[#065f46] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In as Admin
        </Link>
      </div>
    );
  }

  const pending = listings.filter((l) => l.status === "pending_verification");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Admin Verification Queue
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review ownership documents and verify listings before publishing.
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
          {pending.length} Pending Review
        </span>
      </div>

      <div className="space-y-4">
        {listings.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {item.category}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    item.status === "published"
                      ? "bg-emerald-100 text-[#065f46]"
                      : item.status === "pending_verification"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900">
                {item.title}
              </h2>
              <p className="text-xs text-slate-500">
                Owner: {item.owner?.full_name || item.owner?.email} &bull;{" "}
                {item.district}, {item.state} &bull; Survey:{" "}
                {item.survey_number || "N/A"} &bull;{" "}
                {formatCurrency(item.rent_amount, item.currency)}/
                {item.billing_cycle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {item.ownership_doc_url ? (
                <a
                  href={item.ownership_doc_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-stone-50"
                >
                  <FileText className="h-3.5 w-3.5 text-amber-700" />
                  Inspect Proof PDF
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-xs text-slate-400">No PDF attached</span>
              )}

              <button
                onClick={() => toggleVerification(item.id, true)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#065f46] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verify &amp; Publish
              </button>
              <button
                onClick={() => toggleVerification(item.id, false)}
                className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
