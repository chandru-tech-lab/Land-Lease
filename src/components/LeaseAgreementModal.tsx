"use client";

import { Printer, X } from "lucide-react";
import { formatCurrency, formatDuration } from "@/lib/format";
import type { LeaseApplication } from "@/types/database";

interface LeaseAgreementModalProps {
  application: LeaseApplication;
  onClose: () => void;
}

export function LeaseAgreementModal({
  application,
  onClose,
}: LeaseAgreementModalProps) {
  const listing = application.listing;
  if (!listing) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="print-only-card w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl my-8">
        <div className="no-print flex items-center justify-between border-b border-stone-200 pb-4 mb-6">
          <h3 className="text-lg font-bold text-slate-900">
            Digital Lease Agreement Summary
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#065f46] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="space-y-6 text-sm text-slate-800">
          <div className="border-b-2 border-[#065f46] pb-4 flex items-center justify-between">
            <div>
              <div className="text-xl font-extrabold text-[#065f46]">
                TerraLease Agreement Summary
              </div>
              <div className="text-xs text-slate-500">
                Reference ID: {application.id.slice(0, 8).toUpperCase()} &bull;
                Generated {new Date().toLocaleDateString()}
              </div>
            </div>
            <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-[#065f46]">
              {application.status}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Lessor (Landowner)
              </div>
              <div className="mt-1 font-semibold text-slate-900">
                {application.owner?.full_name || "Landowner"}
              </div>
              <div className="text-xs text-slate-600">
                {application.owner?.email}
              </div>
              {application.owner?.phone && (
                <div className="text-xs text-slate-600">
                  {application.owner.phone}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Lessee (Tenant)
              </div>
              <div className="mt-1 font-semibold text-slate-900">
                {application.tenant?.full_name || "Tenant"}
              </div>
              <div className="text-xs text-slate-600">
                {application.tenant?.email}
              </div>
              {application.tenant?.phone && (
                <div className="text-xs text-slate-600">
                  {application.tenant.phone}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Leased Parcel Details
            </div>
            <div className="font-bold text-base text-slate-900">
              {listing.title}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div>
                <span className="text-slate-500">Location:</span>{" "}
                <strong>
                  {listing.village_city ? `${listing.village_city}, ` : ""}
                  {listing.district}, {listing.state}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Survey / Plot No:</span>{" "}
                <strong>{listing.survey_number || "N/A"}</strong>
              </div>
              <div>
                <span className="text-slate-500">Area:</span>{" "}
                <strong>
                  {listing.area_value} {listing.area_unit}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Category:</span>{" "}
                <strong>{listing.category}</strong>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Financial &amp; Duration Terms
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500">Agreed Lease Rent:</span>{" "}
                <strong className="text-[#065f46]">
                  {formatCurrency(application.proposed_rent, listing.currency)}{" "}
                  / {listing.billing_cycle}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Security Deposit:</span>{" "}
                <strong>
                  {formatCurrency(listing.security_deposit, listing.currency)}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Lease Duration:</span>{" "}
                <strong>
                  {formatDuration(application.proposed_duration_months)} (
                  {application.proposed_duration_months} months)
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Site Visit Date:</span>{" "}
                <strong>{application.preferred_visit_date || "TBD"}</strong>
              </div>
            </div>
            {listing.allowed_usage && (
              <div className="pt-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  Permitted Usage:
                </span>{" "}
                {listing.allowed_usage}
              </div>
            )}
            {application.agreed_terms && (
              <div className="pt-1 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  Additional Agreed Clauses:
                </span>{" "}
                {application.agreed_terms}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 pt-6 text-xs text-slate-500">
            <div className="border-t border-stone-300 pt-2">
              Lessor Signature &amp; Date
            </div>
            <div className="border-t border-stone-300 pt-2">
              Lessee Signature &amp; Date
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
