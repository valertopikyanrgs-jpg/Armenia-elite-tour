import type { Currency } from "@/types";

export const CURRENCIES: Currency[] = ["USD", "EUR", "AMD", "CNY", "RUB"];

/** Shown in the header. CNY stays available for stored content and the concierge. */
export const HEADER_CURRENCIES: Currency[] = ["AMD", "USD", "EUR", "RUB"];

/**
 * Units of each currency per 1 USD, mid-October 2026 reference rates:
 * AMD — Central Bank of Armenia (14 Oct), EUR/CNY — ECB (14 Oct), RUB — Bank of Russia (15 Oct).
 */
export const RATES: Record<Currency, number> = {
  USD: 1,
  EUR: 0.8933,
  AMD: 361.43,
  CNY: 6.69,
  RUB: 83.95,
};

export const CURRENCY_META: Record<
  Currency,
  { symbol: string; label: string }
> = {
  USD: { symbol: "$", label: "USD" },
  EUR: { symbol: "€", label: "EUR" },
  RUB: { symbol: "₽", label: "RUB" },
  AMD: { symbol: "֏", label: "AMD" },
  CNY: { symbol: "¥", label: "CNY" },
};

export function formatPrice(
  amountUsd: number,
  currency: Currency,
  rates: Record<Currency, number> = RATES
): string {
  const converted = amountUsd * (rates[currency] ?? RATES[currency]);
  const { symbol } = CURRENCY_META[currency];
  if (currency === "AMD" || currency === "RUB" || currency === "CNY") {
    return `${symbol}${Math.round(converted).toLocaleString("en-US")}`;
  }
  return `${symbol}${converted.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}
