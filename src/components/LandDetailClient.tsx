"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Calculator,
  Calendar,
  CheckCircle2,
  Droplets,
  Eye,
  Fence,
  MapPin,
  Maximize2,
  Route,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { DynamicListingDetailMap } from "@/components/maps/DynamicMaps";
import {
  calculateLeaseTotal,
  formatCurrency,
  formatDuration,
} from "@/lib/format";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { LandListing } from "@/types/database";

interface LandDetailClientProps {
  listing: LandListing;
}

export function LandDetailClient({ listing }: LandDetailClientProps) {
  const router = useRouter();
  const [activePhoto, setActivePhoto] = useState(0);
  const [durationMonths, setDurationMonths] = useState(
    listing.min_duration_months || 12
  );
  const [saved, setSaved] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [proposedRent, setProposedRent] = useState(String(listing.rent_amount));
  const [visitDate, setVisitDate] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const photos =
    listing.photos && listing.photos.length > 0
      ? listing.photos
      : [
          "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
        ];

  const calc = calculateLeaseTotal(
    listing.rent_amount,
    listing.billing_cycle,
    durationMonths,
    listing.security_deposit
  );

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();

    // Increment view count
    supabase.rpc("increment_listing_views", { listing_uuid: listing.id });

    async function checkAuthAndSaved() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data } = await supabase
          .from("saved_lands")
          .select("id")
          .eq("user_id", user.id)
          .eq("listing_id", listing.id)
          .maybeSingle();
        if (data) setSaved(true);
      }
    }
    checkAuthAndSaved();
  }, [listing.id]);

  async function toggleSave() {
    if (!isSupabaseConfigured()) {
      setSaved(!saved);
      return;
    }
    if (!userId) {
      router.push(`/auth/login?next=/lands/${listing.id}`);
      return;
    }
    const supabase = createClient();
    if (saved) {
      await supabase
        .from("saved_lands")
        .delete()
        .eq("user_id", userId)
        .eq("listing_id", listing.id);
      setSaved(false);
    } else {
      await supabase.from("saved_lands").insert({
        user_id: userId,
        listing_id: listing.id,
      });
      setSaved(true);
    }
  }

  async function handleApplicationSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitStatus(null);

    if (!isSupabaseConfigured()) {
      setSubmitStatus({
        type: "error",
        text: "Configure Supabase credentials in .env.local to submit live lease applications.",
      });
      return;
    }

    if (!userId) {
      router.push(`/auth/login?next=/lands/${listing.id}`);
      return;
    }

    setSubmitting(true);
    const supabase = createClient();

    const { data: appData, error } = await supabase
      .from("lease_applications")
      .insert({
        listing_id: listing.id,
        tenant_id: userId,
        owner_id: listing.owner_id,
        proposed_duration_months: durationMonths,
        proposed_rent: Number(proposedRent) || listing.rent_amount,
        preferred_visit_date: visitDate || null,
        message: message.trim(),
        status: visitDate ? "Site Visit Scheduled" : "Inquiry Sent",
      })
      .select()
      .single();

    if (error) {
      setSubmitStatus({ type: "error", text: error.message });
      setSubmitting(false);
      return;
    }

    if (appData && message.trim()) {
      await supabase.from("messages").insert({
        application_id: appData.id,
        sender_id: userId,
        content: message.trim(),
      });
    }

    setSubmitting(false);
    setSubmitStatus({
      type: "success",
      text: "Lease request sent! Track status and messages in your Tenant Dashboard.",
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#065f46]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>

        <button
          onClick={toggleSave}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
            saved
              ? "border-[#065f46] bg-emerald-50 text-[#065f46]"
              : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
          }`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? "fill-[#065f46]" : ""}`} />
          {saved ? "Saved" : "Save Land"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left 2 Columns: Gallery, Specs, Map */}
        <div className="space-y-8 lg:col-span-2">
          {/* Photo Gallery */}
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="relative h-72 sm:h-96 w-full bg-stone-100">
              <img
                src={photos[activePhoto]}
                alt={listing.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex gap-2">
                <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white">
                  {listing.category}
                </span>
                {listing.is_verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#065f46] px-3 py-1 text-xs font-semibold text-white">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Title Verified
                  </span>
                )}
              </div>
            </div>
            {photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3 bg-stone-50">
                {photos.map((url, idx) => (
                  <button
                    key={url + idx}
                    onClick={() => setActivePhoto(idx)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer ${
                      activePhoto === idx
                        ? "border-[#065f46]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Photo ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  {listing.title}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                  <MapPin className="h-4 w-4 text-amber-700" />
                  {listing.village_city ? `${listing.village_city}, ` : ""}
                  {listing.district}, {listing.state}
                  {listing.survey_number && (
                    <span className="ml-2 rounded bg-stone-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                      Survey: {listing.survey_number}
                    </span>
                  )}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                <Eye className="h-3.5 w-3.5" />
                {listing.views_count} views
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-700">
              {listing.description}
            </p>

            {/* Key Specs Table */}
            <h2 className="mt-8 text-lg font-bold text-slate-900">
              Land &amp; Infrastructure Specifications
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Maximize2 className="h-4 w-4 text-[#065f46]" /> Total Area
                </span>
                <span className="font-semibold text-slate-900">
                  {listing.area_value} {listing.area_unit}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Droplets className="h-4 w-4 text-sky-600" /> Water Source
                </span>
                <span className="font-semibold text-slate-900">
                  {listing.water_source}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Route className="h-4 w-4 text-amber-700" /> Road Access
                </span>
                <span className="font-semibold text-slate-900">
                  {listing.road_access}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Zap className="h-4 w-4 text-amber-500" /> Electricity
                </span>
                <span className="font-semibold text-slate-900">
                  {listing.electricity ? "Available" : "Not Connected"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Fence className="h-4 w-4 text-emerald-700" /> Fencing
                </span>
                <span className="font-semibold text-slate-900">
                  {listing.fencing ? "Fenced Boundary" : "Unfenced"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Calendar className="h-4 w-4 text-[#065f46]" /> Lease Term
                </span>
                <span className="font-semibold text-slate-900">
                  {formatDuration(listing.min_duration_months)} –{" "}
                  {formatDuration(listing.max_duration_months)}
                </span>
              </div>
            </div>

            {listing.allowed_usage && (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#065f46]">
                  Allowed Usage &amp; Terms
                </div>
                <p className="mt-1 text-sm text-slate-700">
                  {listing.allowed_usage}
                </p>
              </div>
            )}
          </div>

          {/* Location Map */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Parcel Location &amp; Approximate Boundary
              </h2>
              <span className="font-mono text-xs text-slate-500">
                {listing.latitude.toFixed(4)}, {listing.longitude.toFixed(4)}
              </span>
            </div>
            <DynamicListingDetailMap
              latitude={listing.latitude}
              longitude={listing.longitude}
              title={listing.title}
              locationLabel={`${listing.district}, ${listing.state}`}
            />
          </div>
        </div>

        {/* Right Column: Pricing, Calculator, Owner Badge */}
        <div className="space-y-6">
          {/* Pricing & CTA Card */}
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Lease Rate
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-[#065f46]">
                  {formatCurrency(listing.rent_amount, listing.currency)}
                </span>
                <span className="text-sm text-slate-500">
                  / {listing.billing_cycle}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Refundable Security Deposit:{" "}
                <strong className="text-slate-800">
                  {formatCurrency(listing.security_deposit, listing.currency)}
                </strong>
              </p>
            </div>

            {/* Lease Cost Calculator */}
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Calculator className="h-4 w-4 text-[#065f46]" />
                Lease Cost Calculator
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span>Duration</span>
                  <span className="font-semibold text-[#065f46]">
                    {formatDuration(durationMonths)} ({durationMonths} mo)
                  </span>
                </div>
                <input
                  type="range"
                  min={listing.min_duration_months}
                  max={listing.max_duration_months}
                  step={6}
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(Number(e.target.value))}
                  className="w-full accent-[#065f46]"
                />
              </div>

              <div className="space-y-1.5 border-t border-stone-200 pt-2.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Total Lease Rent</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(calc.totalRent, listing.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Security Deposit</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(calc.securityDeposit, listing.currency)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-1.5 text-sm font-bold text-[#065f46]">
                  <span>Total Commitment</span>
                  <span>
                    {formatCurrency(calc.grandTotal, listing.currency)}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setModalOpen(true)}
              className="w-full rounded-xl bg-[#065f46] py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-900 transition-colors cursor-pointer"
            >
              Request Lease / Book Site Visit
            </button>

            {/* Landowner Verification Badge */}
            <div className="flex items-center gap-3 border-t border-stone-100 pt-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-[#065f46]">
                {(listing.owner?.full_name || "L").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {listing.owner?.full_name || "Verified Landowner"}
                </p>
                <p className="inline-flex items-center gap-1 text-xs text-[#065f46]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {listing.owner?.id_verification_status === "verified"
                    ? "ID Verified Owner"
                    : "Registered Owner"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Request Lease / Book Site Visit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Request Lease / Book Site Visit
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-stone-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApplicationSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Duration (Months)
                  </label>
                  <input
                    type="number"
                    min={listing.min_duration_months}
                    max={listing.max_duration_months}
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Proposed Rent ({listing.currency}/{listing.billing_cycle})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={proposedRent}
                    onChange={(e) => setProposedRent(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Preferred Site Visit Date (Optional)
                </label>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Intended Usage &amp; Inquiry Message
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your intended land use, timeline, or questions for the landowner..."
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                  required
                />
              </div>

              {submitStatus && (
                <div
                  className={`rounded-xl p-3 text-xs font-medium ${
                    submitStatus.type === "success"
                      ? "bg-emerald-50 text-[#065f46] border border-emerald-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {submitStatus.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-stone-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#065f46] px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Sending..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
