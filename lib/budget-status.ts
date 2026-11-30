export function budgetPct(row: { budget: number | null; spent: number }) {
  return row.budget && row.budget > 0 ? row.spent / row.budget : 0
}

export function budgetLevel(row: { budget: number | null; spent: number }) {
  const pct = budgetPct(row)
  if (pct > 1) return "over" as const
  if (pct >= 0.8) return "warning" as const
  return "ok" as const
}
