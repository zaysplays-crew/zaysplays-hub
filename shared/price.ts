/** Prices on cards: whole Indian rupees, shown with Indian digit grouping (₹1,50,000). */
import { LIMITS, PRICE_UNITS, type Price } from "./types";

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatRupees(amount: number): string {
  return rupees.format(amount);
}

const isAmount = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= LIMITS.priceMax;

export function isPrice(v: unknown): v is Price {
  if (typeof v !== "object" || v === null) return false;
  const { amount, unit } = v as Record<string, unknown>;
  return isAmount(amount) && typeof unit === "string" && Object.hasOwn(PRICE_UNITS, unit);
}

/** What someone typed ("₹1,50,000") as a number. Empty → undefined; not a usable amount → null. */
export function parseAmount(text: string): number | null | undefined {
  const digits = text.replace(/[₹,\s]/g, "");
  if (!digits) return text.trim() ? null : undefined;
  if (!/^\d+$/.test(digits)) return null;
  const n = Number(digits);
  return isAmount(n) ? n : null;
}
