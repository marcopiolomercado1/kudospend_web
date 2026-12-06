import { createClient } from "@/lib/supabase/server"

export type TransactionRow = {
  id: string
  type: "expense" | "income" | "savings"
  amount: number
  note: string | null
  date: string
  category: { name: string; parent: string | null } | null
  goals: { name: string } | null
}

type RawRow = Omit<TransactionRow, "category"> & { category_id: string | null }

// range.start is inclusive, range.end is exclusive
export async function getTransactions(
  limit: number,
  range?: { start: string; end: string },
  opts?: { type?: TransactionRow["type"]; sort?: "date" | "amount" }
) {
  const supabase = await createClient()

  let query = supabase
    .from("transactions")
    .select("id, type, amount, note, date, category_id, goals(name)")
  if (range) query = query.gte("date", range.start).lt("date", range.end)
  if (opts?.type) query = query.eq("type", opts.type)

  const ordered =
    opts?.sort === "amount"
      ? query
          .order("amount", { ascending: false })
          .order("date", { ascending: false })
      : query
          .order("date", { ascending: false })
          .order("created_at", { ascending: false })

  const [{ data, error }, { data: cats }] = await Promise.all([
    ordered.limit(limit),
    supabase.from("categories").select("id, name, parent_id"),
  ])
  if (error) console.error("transactions:", error.message, error.code)

  const byId = new Map((cats ?? []).map((c) => [c.id, c]))

  return ((data ?? []) as unknown as RawRow[]).map(({ category_id, ...t }) => {
    const c = category_id ? byId.get(category_id) : undefined
    const parent = c?.parent_id ? byId.get(c.parent_id) : undefined
    return {
      ...t,
      category: c ? { name: c.name, parent: parent?.name ?? null } : null,
    }
  }) as TransactionRow[]
}
