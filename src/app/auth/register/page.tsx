"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, MapPin, Phone, User } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { UserRole } from "@/types/database";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("tenant");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured yet. Add your credentials to .env.local first."
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          role,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/profile");
      router.refresh();
    } else {
      setSuccess(
        "Account created! Check your email to confirm your address, then sign in."
      );
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2 text-[#065f46]">
          <MapPin className="h-6 w-6" />
          <span className="text-xl font-bold text-slate-900">
            Create TerraLease Account
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Join as a Landowner or Tenant to lease verified parcels.
        </p>

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              I am registering as
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("tenant")}
                className={`rounded-xl border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  role === "tenant"
                    ? "border-[#065f46] bg-emerald-50 text-[#065f46]"
                    : "border-stone-200 text-slate-600 hover:bg-stone-50"
                }`}
              >
                Tenant (Lessee)
              </button>
              <button
                type="button"
                onClick={() => setRole("landowner")}
                className={`rounded-xl border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  role === "landowner"
                    ? "border-[#065f46] bg-emerald-50 text-[#065f46]"
                    : "border-stone-200 text-slate-600 hover:bg-stone-50"
                }`}
              >
                Landowner (Lessor)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Rameshwar Rao"
                className="w-full rounded-xl border border-stone-200 py-2 pl-9 pr-3 text-sm focus:border-[#065f46] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98450 11223"
                className="w-full rounded-xl border border-stone-200 py-2 pl-9 pr-3 text-sm focus:border-[#065f46] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-stone-200 py-2 pl-9 pr-3 text-sm focus:border-[#065f46] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Password (min 6 chars)
            </label>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-stone-200 py-2 pl-9 pr-3 text-sm focus:border-[#065f46] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-[#065f46]">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#065f46] py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Already registered?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-[#065f46] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
