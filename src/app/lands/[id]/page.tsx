import { notFound } from "next/navigation";
import { LandDetailClient } from "@/components/LandDetailClient";
import { SEED_LISTINGS } from "@/lib/seed-data";
import {
  createServerSupabaseClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import type { LandListing } from "@/types/database";

async function getListing(id: string): Promise<LandListing | null> {
  if (!isServerSupabaseConfigured()) {
    return SEED_LISTINGS.find((l) => l.id === id) || null;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("land_listings")
      .select("*, owner:profiles(*)")
      .eq("id", id)
      .single();

    if (error || !data) {
      return SEED_LISTINGS.find((l) => l.id === id) || null;
    }
    return data as LandListing;
  } catch {
    return SEED_LISTINGS.find((l) => l.id === id) || null;
  }
}

export default async function LandDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getListing(id);

  if (!listing) {
    notFound();
  }

  return <LandDetailClient listing={listing} />;
}
