"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  ImagePlus,
  MapPin,
  UploadCloud,
} from "lucide-react";
import { DynamicLocationPickerMap } from "@/components/maps/DynamicMaps";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  AREA_UNITS,
  LAND_CATEGORIES,
  type AreaUnit,
  type BillingCycle,
  type Currency,
  type LandCategory,
} from "@/types/database";

const STEPS = [
  "Basic Info",
  "Location & Pin",
  "Area & Infra",
  "Lease Terms",
  "Media & Proof",
];

export default function ListLandPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Step 1
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<LandCategory>("Agricultural");
  const [description, setDescription] = useState("");

  // Step 2
  const [stateName, setStateName] = useState("");
  const [district, setDistrict] = useState("");
  const [villageCity, setVillageCity] = useState("");
  const [surveyNumber, setSurveyNumber] = useState("");
  const [latitude, setLatitude] = useState(20.5937);
  const [longitude, setLongitude] = useState(78.9629);

  // Step 3
  const [areaValue, setAreaValue] = useState("5");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("Acres");
  const [waterSource, setWaterSource] = useState("Borewell");
  const [roadAccess, setRoadAccess] = useState("24ft Paved Road");
  const [electricity, setElectricity] = useState(true);
  const [fencing, setFencing] = useState(false);

  // Step 4
  const [rentAmount, setRentAmount] = useState("35000");
  const [currency, setCurrency] = useState<Currency>("INR");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("Monthly");
  const [securityDeposit, setSecurityDeposit] = useState("100000");
  const [minDuration, setMinDuration] = useState("12");
  const [maxDuration, setMaxDuration] = useState("60");
  const [allowedUsage, setAllowedUsage] = useState("");

  // Step 5
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setCheckingAuth(false);
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user?.id ?? null);
      setCheckingAuth(false);
    });
  }, []);

  async function handleSubmit() {
    setError("");
    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured. Add credentials to .env.local to publish listings."
      );
      return;
    }
    if (!userId) {
      router.push("/auth/login?next=/list-land");
      return;
    }

    setSubmitting(true);
    const supabase = createClient();

    try {
      const uploadedPhotoUrls: string[] = [];
      for (const file of photoFiles) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${userId}/photos/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("land-media")
          .upload(path, file);
        if (uploadErr) throw uploadErr;
        const { data: pub } = supabase.storage
          .from("land-media")
          .getPublicUrl(path);
        uploadedPhotoUrls.push(pub.publicUrl);
      }

      let ownershipDocUrl: string | null = null;
      if (docFile) {
        const path = `${userId}/docs/${Date.now()}-${docFile.name}`;
        const { error: docErr } = await supabase.storage
          .from("land-media")
          .upload(path, docFile);
        if (docErr) throw docErr;
        const { data: pub } = supabase.storage
          .from("land-media")
          .getPublicUrl(path);
        ownershipDocUrl = pub.publicUrl;
      }

      const { error: insertErr } = await supabase.from("land_listings").insert({
        owner_id: userId,
        title,
        category,
        description,
        state: stateName,
        district,
        village_city: villageCity,
        survey_number: surveyNumber,
        latitude,
        longitude,
        area_value: Number(areaValue) || 1,
        area_unit: areaUnit,
        water_source: waterSource,
        road_access: roadAccess,
        electricity,
        fencing,
        rent_amount: Number(rentAmount) || 0,
        currency,
        billing_cycle: billingCycle,
        security_deposit: Number(securityDeposit) || 0,
        min_duration_months: Number(minDuration) || 12,
        max_duration_months: Number(maxDuration) || 60,
        allowed_usage: allowedUsage,
        photos: uploadedPhotoUrls,
        ownership_doc_url: ownershipDocUrl,
        status: "pending_verification",
        is_verified: false,
      });

      if (insertErr) throw insertErr;

      router.push("/dashboard/landowner");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit listing");
      setSubmitting(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-slate-500">
        Loading wizard...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          List Your Land for Lease
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Complete all 5 steps. Listings go live after admin title verification.
        </p>
      </div>

      {!userId && isSupabaseConfigured() && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-center justify-between gap-4">
          <span>Please sign in as a Landowner to save and publish your listing.</span>
          <Link
            href="/auth/login?next=/list-land"
            className="shrink-0 rounded-xl bg-[#065f46] px-4 py-2 text-xs font-semibold text-white"
          >
            Sign In
          </Link>
        </div>
      )}

      {/* Stepper */}
      <div className="mb-6 flex items-center justify-between gap-2 overflow-x-auto pb-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              step === idx
                ? "bg-[#065f46] text-white"
                : idx < step
                ? "bg-emerald-100 text-[#065f46]"
                : "bg-stone-100 text-slate-500"
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[11px]">
              {idx < step ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
            </span>
            {label}
          </button>
        ))}
      </div>

      {/* Form Card */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Step 1: Basic Information
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Land Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 10-Acre Irrigated Farmland near Nashik"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Land Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as LandCategory)}
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
              >
                {LAND_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe soil type, surroundings, proximity to highways/substations, and existing structures..."
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Step 2: Location &amp; Interactive Map Pin Picker
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  State
                </label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Maharashtra"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  District
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Nashik"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Village / City
                </label>
                <input
                  type="text"
                  value={villageCity}
                  onChange={(e) => setVillageCity(e.target.value)}
                  placeholder="Niphad"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Survey / Plot Number
                </label>
                <input
                  type="text"
                  value={surveyNumber}
                  onChange={(e) => setSurveyNumber(e.target.value)}
                  placeholder="SY-142/2A"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <MapPin className="h-3.5 w-3.5 text-[#065f46]" />
                  Click on the map to drop your parcel pin
                </span>
                <span className="font-mono text-xs text-slate-500">
                  {latitude}, {longitude}
                </span>
              </div>
              <DynamicLocationPickerMap
                latitude={latitude}
                longitude={longitude}
                onChange={(lat, lng) => {
                  setLatitude(lat);
                  setLongitude(lng);
                }}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Step 3: Area &amp; Infrastructure Specs
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Area Size
                </label>
                <input
                  type="number"
                  min={0.1}
                  step="any"
                  value={areaValue}
                  onChange={(e) => setAreaValue(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Unit
                </label>
                <select
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Water Source
                </label>
                <input
                  type="text"
                  value={waterSource}
                  onChange={(e) => setWaterSource(e.target.value)}
                  placeholder="Borewell, Canal, Municipal, None"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Road Access
                </label>
                <input
                  type="text"
                  value={roadAccess}
                  onChange={(e) => setRoadAccess(e.target.value)}
                  placeholder="24ft Tar Road, Highway Frontage"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={electricity}
                  onChange={(e) => setElectricity(e.target.checked)}
                  className="h-4 w-4 accent-[#065f46]"
                />
                Electricity Connection Available
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={fencing}
                  onChange={(e) => setFencing(e.target.checked)}
                  className="h-4 w-4 accent-[#065f46]"
                />
                Perimeter Fencing Installed
              </label>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Step 4: Lease Terms
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Rent Amount
                </label>
                <input
                  type="number"
                  min={0}
                  value={rentAmount}
                  onChange={(e) => setRentAmount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Billing Cycle
                </label>
                <select
                  value={billingCycle}
                  onChange={(e) =>
                    setBillingCycle(e.target.value as BillingCycle)
                  }
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Security Deposit ({currency})
                </label>
                <input
                  type="number"
                  min={0}
                  value={securityDeposit}
                  onChange={(e) => setSecurityDeposit(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Min Duration (Months)
                </label>
                <input
                  type="number"
                  min={1}
                  value={minDuration}
                  onChange={(e) => setMinDuration(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Max Duration (Months)
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxDuration}
                  onChange={(e) => setMaxDuration(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Allowed Usage &amp; Rules
              </label>
              <textarea
                rows={3}
                value={allowedUsage}
                onChange={(e) => setAllowedUsage(e.target.value)}
                placeholder="e.g. Organic farming, polyhouse structures permitted. No permanent concrete construction."
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">
              Step 5: Upload Photos &amp; Ownership Proof
            </h2>

            <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-5">
              <label className="flex cursor-pointer flex-col items-center gap-2 text-center">
                <ImagePlus className="h-8 w-8 text-[#065f46]" />
                <span className="text-sm font-semibold text-slate-800">
                  Upload Land Photos (JPG, PNG, WebP)
                </span>
                <span className="text-xs text-slate-500">
                  Stored securely in Supabase Storage (`land-media` bucket)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) =>
                    setPhotoFiles(Array.from(e.target.files || []))
                  }
                  className="hidden"
                />
              </label>
              {photoFiles.length > 0 && (
                <p className="mt-3 text-center text-xs font-semibold text-[#065f46]">
                  {photoFiles.length} photo(s) selected:{" "}
                  {photoFiles.map((f) => f.name).join(", ")}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-5">
              <label className="flex cursor-pointer flex-col items-center gap-2 text-center">
                <FileText className="h-8 w-8 text-amber-700" />
                <span className="text-sm font-semibold text-slate-800">
                  Upload Ownership Proof / 7-12 Extract / Title Deed (PDF)
                </span>
                <span className="text-xs text-slate-500">
                  Reviewed by TerraLease Admin before publishing
                </span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              {docFile && (
                <p className="mt-3 text-center text-xs font-semibold text-amber-800">
                  Selected document: {docFile.name}
                </p>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-stone-100 pt-5">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-stone-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="inline-flex items-center gap-1 rounded-xl bg-[#065f46] px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
            >
              Next Step <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-[#065f46] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
            >
              <UploadCloud className="h-4 w-4" />
              {submitting ? "Submitting..." : "Submit for Verification"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
