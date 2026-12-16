"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "";

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email ?? null);
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        if (data) setProfile(data as Profile);
      } else {
        setUserEmail(null);
        setProfile(null);
      }
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setProfile(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const isAdmin =
    profile?.role === "admin" ||
    (Boolean(adminEmail) && userEmail?.toLowerCase() === adminEmail.toLowerCase());

  const navLinkClass = (href: string) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      pathname === href
        ? "bg-emerald-900/10 text-[#065f46]"
        : "text-slate-600 hover:text-[#065f46] hover:bg-emerald-50"
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#065f46] text-white shadow-sm">
            <MapPin className="h-5 w-5" />
          </span>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Terra<span className="text-[#065f46]">Lease</span>
            </span>
            <span className="hidden sm:block text-[10px] font-medium uppercase tracking-wider text-stone-500">
              Verified Land Marketplace
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link href="/explore" className={navLinkClass("/explore")}>
            <Compass className="h-4 w-4" />
            Explore Lands
          </Link>
          <Link href="/list-land" className={navLinkClass("/list-land")}>
            <PlusCircle className="h-4 w-4" />
            List Your Land
          </Link>
          {userEmail && (
            <>
              <Link
                href="/dashboard/landowner"
                className={navLinkClass("/dashboard/landowner")}
              >
                <LayoutDashboard className="h-4 w-4" />
                Owner Hub
              </Link>
              <Link
                href="/dashboard/tenant"
                className={navLinkClass("/dashboard/tenant")}
              >
                <LayoutDashboard className="h-4 w-4" />
                Tenant Hub
              </Link>
            </>
          )}
          {isAdmin && (
            <Link href="/admin" className={navLinkClass("/admin")}>
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center gap-3">
          {userEmail ? (
            <>
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
              >
                <User className="h-4 w-4 text-[#065f46]" />
                <span className="max-w-[140px] truncate">
                  {profile?.full_name || userEmail}
                </span>
              </Link>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-stone-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-stone-100 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/auth/register"
                className="rounded-lg bg-[#065f46] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-900 transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-stone-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-2">
          <Link
            href="/explore"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50"
          >
            Explore Lands
          </Link>
          <Link
            href="/list-land"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50"
          >
            List Your Land
          </Link>
          {userEmail ? (
            <>
              <Link
                href="/dashboard/landowner"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50"
              >
                Landowner Dashboard
              </Link>
              <Link
                href="/dashboard/tenant"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50"
              >
                Tenant Dashboard
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-[#065f46] hover:bg-emerald-50"
                >
                  Admin Verification
                </Link>
              )}
              <Link
                href="/profile"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50"
              >
                Profile ({profile?.full_name || userEmail})
              </Link>
              <button
                onClick={handleSignOut}
                className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link
                href="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-slate-700"
              >
                Log in
              </Link>
              <Link
                href="/auth/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center rounded-lg bg-[#065f46] px-3 py-2 text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
