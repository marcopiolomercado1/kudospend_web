import { manilaToday, monthInfo } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export type BudgetRow = {
  categoryId: string
  name: string
  budget: number | null
  spent: number
  lastSpent: number // spending up to the same day last month
}

export async function getBudgetOverview(date?: string) {
  const supabase = await createClient()
  const m = monthInfo(date ?? manilaToday())

  const [
    { data: cats },
    { data: budgets },
    { data: tx },
    { count: prevCount },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, parent_id")
      .eq("type", "expense")
      .order("name"),
    supabase
      .from("budgets")
      .select("category_id, amount")
      .eq("month", m.monthStart),
    supabase
      .from("transactions")
      .select("category_id, amount, date")
      .eq("type", "expense")
      .gte("date", m.prevStart)
      .lt("date", m.nextStart),
    supabase
      .from("budgets")
      .select("id", { count: "exact", head: true })
      .eq("month", m.prevStart),
  ])

  // budgets live on parent categories; spending in a subcategory counts toward its parent
  const rootOf = new Map((cats ?? []).map((c) => [c.id, c.parent_id ?? c.id]))
  const budgetBy = new Map(
    (budgets ?? []).map((b) => [b.category_id, Number(b.amount)])
  )
  const spent = new Map<string, number>()
  const last = new Map<string, number>()

  for (const t of tx ?? []) {
    if (!t.category_id) continue
    const root = rootOf.get(t.category_id) ?? t.category_id
    const amt = Number(t.amount)
    if (t.date >= m.monthStart) {
      spent.set(root, (spent.get(root) ?? 0) + amt)
    } else if (t.date <= m.prevCutoff) {
      last.set(root, (last.get(root) ?? 0) + amt)
    }
  }

  const rows: BudgetRow[] = (cats ?? [])
    .filter((c) => !c.parent_id)
    .map((c) => ({
      categoryId: c.id,
      name: c.name,
      budget: budgetBy.get(c.id) ?? null,
      spent: spent.get(c.id) ?? 0,
      lastSpent: last.get(c.id) ?? 0,
    }))
    .sort(
      (a, b) =>
        Number(b.budget !== null) - Number(a.budget !== null) ||
        a.name.localeCompare(b.name)
    )

  return {
    rows,
    label: m.label,
    daysLeft: m.daysLeft,
    canCopy: (budgets ?? []).length === 0 && (prevCount ?? 0) > 0,
  }
}
