import { CurrencyCode } from "@/types/bookstore";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  rateFromINR: number; // 1 INR = X currency
  countryName: string;
  countryCode: string;
  provider: "Razorpay" | "Stripe";
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: {
    code: "INR",
    symbol: "₹",
    label: "INR (₹) — India",
    locale: "en-IN",
    rateFromINR: 1,
    countryName: "India",
    countryCode: "IN",
    provider: "Razorpay",
  },
  USD: {
    code: "USD",
    symbol: "$",
    label: "USD ($) — United States",
    locale: "en-US",
    rateFromINR: 0.0118,
    countryName: "United States",
    countryCode: "US",
    provider: "Stripe",
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    label: "EUR (€) — Europe",
    locale: "en-IE",
    rateFromINR: 0.0109,
    countryName: "Germany",
    countryCode: "DE",
    provider: "Stripe",
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    label: "GBP (£) — United Kingdom",
    locale: "en-GB",
    rateFromINR: 0.0093,
    countryName: "United Kingdom",
    countryCode: "GB",
    provider: "Stripe",
  },
  AED: {
    code: "AED",
    symbol: "AED",
    label: "AED — UAE",
    locale: "en-AE",
    rateFromINR: 0.0433,
    countryName: "United Arab Emirates",
    countryCode: "AE",
    provider: "Stripe",
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function convertFromINR(amountINR: number, currency: CurrencyCode): number {
  if (currency === "INR") return Math.round(amountINR);
  const rate = CURRENCIES[currency].rateFromINR;
  const raw = amountINR * rate;
  // Friendly retail rounding for international display
  return Math.max(0.99, Math.round(raw * 100) / 100);
}

export function formatPrice(amountINR: number, currency: CurrencyCode = "INR"): string {
  const cfg = CURRENCIES[currency];
  const converted = convertFromINR(amountINR, currency);
  return new Intl.NumberFormat(cfg.locale, {
    style: "currency",
    currency: cfg.code,
    maximumFractionDigits: currency === "INR" ? 0 : 2,
  }).format(converted);
}
