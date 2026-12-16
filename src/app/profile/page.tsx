"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldAlert, User } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile, UserRole } from "@/types/database";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("tenant");
  const [verificationStatus, setVerificationStatus] =
    useState<Profile["id_verification_status"]>("unverified");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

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
      setEmail(user.email || "");

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) {
        const p = data as Profile;
        setFullName(p.full_name || "");
        setPhone(p.phone || "");
        setRole(p.role || "tenant");
        setVerificationStatus(p.id_verification_status || "unverified");
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: userId,
        email,
        full_name: fullName,
        phone,
        role,
        id_verification_status: verificationStatus,
      });

    setSaving(false);
    setMessage(error ? error.message : "Profile updated successfully.");
  }

  async function requestVerification() {
    if (!userId) return;
    const supabase = createClient();
    await supabase
      .from("profiles")
      .update({ id_verification_status: "pending" })
      .eq("id", userId);
    setVerificationStatus("pending");
    setMessage("ID verification request submitted for admin review.");
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-sm text-slate-500">
        Loading profile...
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Sign in required</h1>
        <p className="mt-2 text-sm text-slate-500">
          Please sign in to view and complete your TerraLease profile.
        </p>
        <Link
          href="/auth/login?next=/profile"
          className="mt-5 inline-block rounded-xl bg-[#065f46] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-[#065f46]">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Your Profile</h1>
              <p className="text-xs text-slate-500">{email}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              verificationStatus === "verified"
                ? "bg-emerald-100 text-[#065f46]"
                : verificationStatus === "pending"
                ? "bg-amber-100 text-amber-800"
                : "bg-stone-100 text-slate-600"
            }`}
          >
            {verificationStatus === "verified" ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : verificationStatus === "pending" ? (
              <Clock className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            ID: {verificationStatus}
          </span>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Primary Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#065f46] focus:outline-none"
            >
              <option value="tenant">Tenant (Lessee)</option>
              <option value="landowner">Landowner (Lessor)</option>
            </select>
          </div>

          {message && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-[#065f46]">
              {message}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {verificationStatus === "unverified" && (
              <button
                type="button"
                onClick={requestVerification}
                className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                Request ID Verification
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="ml-auto rounded-xl bg-[#065f46] px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
