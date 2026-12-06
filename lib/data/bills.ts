import type { Frequency } from "@/lib/bills"
import { createClient } from "@/lib/supabase/server"

export type BillRow = {
  id: string
  name: string
  amount: number
  category_id: string | null
  frequency: Frequency
  next_due: string
  active: boolean
  category: { name: string; parent: string | null } | null
}

export async function getBills(): Promise<BillRow[]> {
  const supabase = await createClient()

  const [{ data, error }, { data: cats }] = await Promise.all([
    supabase
      .from("bills")
      .select("id, name, amount, category_id, frequency, next_due, active")
      .order("next_due", { ascending: true }),
    supabase.from("categories").select("id, name, parent_id"),
  ])
  if (error) console.error("bills:", error.message, error.code)

  const byId = new Map((cats ?? []).map((c) => [c.id, c]))

  return (data ?? []).map((b) => {
    const c = b.category_id ? byId.get(b.category_id) : undefined
    const parent = c?.parent_id ? byId.get(c.parent_id) : undefined
    return {
      ...b,
      amount: Number(b.amount),
      frequency: b.frequency as Frequency,
      category: c ? { name: c.name, parent: parent?.name ?? null } : null,
    }
  })
}
