export type UserRole = "landowner" | "tenant" | "admin";
export type VerificationStatus = "unverified" | "pending" | "verified";

export type LandCategory =
  | "Agricultural"
  | "Commercial"
  | "Industrial"
  | "Residential Plot"
  | "Solar/Renewable";

export type AreaUnit = "Acres" | "Hectares" | "Sq.Ft" | "Cents";
export type Currency = "INR" | "USD";
export type BillingCycle = "Monthly" | "Yearly";
export type ListingStatus =
  | "draft"
  | "pending_verification"
  | "published"
  | "leased"
  | "rejected";

export type ApplicationStatus =
  | "Inquiry Sent"
  | "Site Visit Scheduled"
  | "Approved"
  | "Active Lease"
  | "Rejected";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  phone: string | null;
  role: UserRole;
  id_verification_status: VerificationStatus;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface LandListing {
  id: string;
  owner_id: string;
  title: string;
  category: LandCategory;
  description: string;
  state: string;
  district: string;
  village_city: string;
  survey_number: string;
  latitude: number;
  longitude: number;
  area_value: number;
  area_unit: AreaUnit;
  water_source: string;
  road_access: string;
  electricity: boolean;
  fencing: boolean;
  rent_amount: number;
  currency: Currency;
  billing_cycle: BillingCycle;
  security_deposit: number;
  min_duration_months: number;
  max_duration_months: number;
  allowed_usage: string;
  photos: string[];
  ownership_doc_url: string | null;
  status: ListingStatus;
  is_verified: boolean;
  views_count: number;
  created_at: string;
  updated_at: string;
  owner?: Profile;
}

export interface LeaseApplication {
  id: string;
  listing_id: string;
  tenant_id: string;
  owner_id: string;
  proposed_duration_months: number;
  proposed_rent: number;
  preferred_visit_date: string | null;
  visit_notes: string | null;
  message: string | null;
  status: ApplicationStatus;
  agreed_terms: string | null;
  created_at: string;
  updated_at: string;
  listing?: LandListing;
  tenant?: Profile;
  owner?: Profile;
}

export interface Message {
  id: string;
  application_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender?: Profile;
}

export interface SavedLand {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
  listing?: LandListing;
}

export const LAND_CATEGORIES: LandCategory[] = [
  "Agricultural",
  "Commercial",
  "Industrial",
  "Residential Plot",
  "Solar/Renewable",
];

export const AREA_UNITS: AreaUnit[] = ["Acres", "Hectares", "Sq.Ft", "Cents"];
