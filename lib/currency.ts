// Common currencies that use two decimals (amounts are stored with cents)
export const CURRENCIES = [
  { code: "PHP", name: "Philippine peso" },
  { code: "USD", name: "US dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British pound" },
  { code: "AUD", name: "Australian dollar" },
  { code: "CAD", name: "Canadian dollar" },
  { code: "NZD", name: "New Zealand dollar" },
  { code: "SGD", name: "Singapore dollar" },
  { code: "HKD", name: "Hong Kong dollar" },
  { code: "CNY", name: "Chinese yuan" },
  { code: "INR", name: "Indian rupee" },
  { code: "MYR", name: "Malaysian ringgit" },
  { code: "THB", name: "Thai baht" },
  { code: "AED", name: "UAE dirham" },
  { code: "SAR", name: "Saudi riyal" },
  { code: "CHF", name: "Swiss franc" },
] as const

export type CurrencyCode = (typeof CURRENCIES)[number]["code"]
export const DEFAULT_CURRENCY: CurrencyCode = "PHP"

export const isCurrency = (v: unknown): v is CurrencyCode =>
  CURRENCIES.some((c) => c.code === v)

export function makeMoney(code: CurrencyCode) {
  const full = new Intl.NumberFormat("en", {
    style: "currency",
    currency: code,
  })
  const clean = new Intl.NumberFormat("en", {
    style: "currency",
    currency: code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  const symbol =
    new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
    })
      .formatToParts(0)
      .find((p) => p.type === "currency")?.value ?? code

  return {
    code,
    symbol,
    money: (n: number) => full.format(n), // ₱1,000.00
    clean: (n: number) => clean.format(n), // ₱1,000 (decimals only when needed)
  }
}

export type Money = ReturnType<typeof makeMoney>
