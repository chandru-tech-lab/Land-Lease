import type { BillingCycle, Currency } from "@/types/database";

export function formatCurrency(amount: number, currency: Currency = "INR"): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDuration(months: number): string {
  if (months < 12) {
    return `${months} ${months === 1 ? "month" : "months"}`;
  }
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (rem === 0) {
    return `${years} ${years === 1 ? "year" : "years"}`;
  }
  return `${years}y ${rem}m`;
}

export function calculateLeaseTotal(
  rentAmount: number,
  billingCycle: BillingCycle,
  durationMonths: number,
  securityDeposit: number
): {
  monthlyEquivalent: number;
  totalRent: number;
  securityDeposit: number;
  grandTotal: number;
} {
  const monthlyEquivalent =
    billingCycle === "Yearly" ? rentAmount / 12 : rentAmount;
  const totalRent = Math.round(monthlyEquivalent * durationMonths);
  const grandTotal = totalRent + securityDeposit;
  return {
    monthlyEquivalent: Math.round(monthlyEquivalent),
    totalRent,
    securityDeposit,
    grandTotal,
  };
}
