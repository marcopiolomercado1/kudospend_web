"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type TxState = { error?: string; success?: boolean } | undefined

export async function addTransaction(
  _prev: TxState,
  formData: FormData
): Promise<TxState> {
  const amount = Number(formData.get("amount"))
  const type = String(formData.get("type"))
  const categoryId = String(formData.get("category_id") ?? "")
  const date = String(formData.get("date") ?? "")
  const note = String(formData.get("note") ?? "").trim()

  if (!Number.isFinite(amount) || amount <= 0)
    return { error: "Enter an amount greater than 0." }
  if (type !== "expense" && type !== "income")
    return { error: "Pick expense or income." }

  const supabase = await createClient()
  const { error } = await supabase.from("transactions").insert({
    type,
    amount,
    category_id: categoryId || null,
    note: note || null,
    date: date || undefined,
  })
  if (error) return { error: error.message }

  revalidatePath("/dashboard", "layout")
  return { success: true }
}

export async function deleteTransaction(formData: FormData) {
  const id = String(formData.get("id") ?? "")
  if (!id) return

  const supabase = await createClient()
  await supabase.from("transactions").delete().eq("id", id)
  revalidatePath("/dashboard", "layout")
}
