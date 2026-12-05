import { createClient } from "@/lib/supabase/server"

export type TransactionRow = {
  id: string
  type: "expense" | "income" | "savings"
  amount: number
  note: string | null
  date: string
  categories: { name: string } | null
  goals: { name: string } | null
}

// range.start is inclusive, range.end is exclusive
export async function getTransactions(
  limit: number,
  range?: { start: string; end: string }
) {
  const supabase = await createClient()

  let query = supabase
    .from("transactions")
    .select("id, type, amount, note, date, categories(name), goals(name)")
  if (range) query = query.gte("date", range.start).lt("date", range.end)

  const { data, error } = await query
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit)
  if (error) console.error("transactions:", error.message, error.code)

  return (data ?? []) as unknown as TransactionRow[]
}
