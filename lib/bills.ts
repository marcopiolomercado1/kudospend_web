import { daysUntil, shortDate } from "@/lib/format"

export type Frequency = "weekly" | "monthly" | "yearly"

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
}

export const monthlyEquivalent = (amount: number, f: Frequency) =>
  f === "weekly" ? (amount * 52) / 12 : f === "yearly" ? amount / 12 : amount

export function addDays(iso: string, n: number) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5)
    .toISOString()
    .slice(0, 10)
}

export function dueStatus(nextDue: string) {
  const d = daysUntil(nextDue)
  const date = shortDate(nextDue)

  if (d < 0) {
    return {
      text: `Overdue by ${-d} day${-d === 1 ? "" : "s"} · ${date}`,
      tone: "overdue" as const,
    }
  }
  if (d === 0) return { text: "Due today", tone: "soon" as const }
  if (d === 1) return { text: "Due tomorrow", tone: "soon" as const }
  if (d <= 7)
    return { text: `Due in ${d} days · ${date}`, tone: "soon" as const }
  return { text: `Due ${date}`, tone: "later" as const }
}
