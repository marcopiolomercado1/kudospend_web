"use server"

import { revalidatePath } from "next/cache"

import { kudosDiff, kudosSnapshot } from "@/lib/kudos"
import { createClient } from "@/lib/supabase/server"

export type Kudos = { points: number; streak: number; badges: string[] }
export type TxState =
  { error?: string; success?: boolean; kudos?: Kudos } | undefined

export async function addTransaction(
  _prev: TxState,
  formData: FormData
): Promise<TxState> {
  const amount = Number(formData.get("amount"))
  const type = String(formData.get("type"))
  const categoryId = String(formData.get("category_id") ?? "")
  const goalId = String(formData.get("goal_id") ?? "")
  const date = String(formData.get("date") ?? "")
  const note = String(formData.get("note") ?? "").trim()

  if (!Number.isFinite(amount) || amount <= 0)
    return { error: "Enter an amount greater than 0." }
  if (type !== "expense" && type !== "income" && type !== "savings") {
    return { error: "Pick expense, income, or savings." }
  }
  if (type === "savings" && !goalId)
    return { error: "Pick a goal to save toward." }

  const supabase = await createClient()
  const before = await kudosSnapshot(supabase)

  const { error } = await supabase.from("transactions").insert({
    type,
    amount,
    category_id: type === "savings" ? null : categoryId || null,
    goal_id: type === "savings" ? goalId : null,
    note: note || null,
    date: date || undefined,
  })
  if (error) return { error: error.message }

  const earned = kudosDiff(before, await kudosSnapshot(supabase))

  revalidatePath("/dashboard", "layout")

  return {
    success: true,
    kudos: earned.points > 0 || earned.badges.length > 0 ? earned : undefined,
  }
}

export async function deleteTransaction(formData: FormData) {
  const id = String(formData.get("id") ?? "")
  if (!id) return

  const supabase = await createClient()
  await supabase.from("transactions").delete().eq("id", id)
  revalidatePath("/dashboard", "layout")
}
