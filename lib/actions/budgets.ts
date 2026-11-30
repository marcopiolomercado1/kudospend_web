"use server"

import { revalidatePath } from "next/cache"

import { manilaToday, monthInfo } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export async function setBudget(formData: FormData) {
  const categoryId = String(formData.get("category_id") ?? "")
  const raw = String(formData.get("amount") ?? "").trim()
  if (!categoryId) return

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { monthStart } = monthInfo(manilaToday())
  const amount = Number(raw)

  if (raw === "" || !Number.isFinite(amount) || amount <= 0) {
    // blank or 0 clears the budget
    await supabase
      .from("budgets")
      .delete()
      .eq("category_id", categoryId)
      .eq("month", monthStart)
  } else {
    await supabase.from("budgets").upsert(
      {
        user_id: user.id,
        category_id: categoryId,
        month: monthStart,
        amount,
      },
      { onConflict: "user_id,category_id,month" }
    )
  }

  revalidatePath("/dashboard", "layout")
}

export async function copyLastMonthBudgets() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { monthStart, prevStart } = monthInfo(manilaToday())
  const { data: prev } = await supabase
    .from("budgets")
    .select("category_id, amount")
    .eq("month", prevStart)
  if (!prev?.length) return

  await supabase.from("budgets").upsert(
    prev.map((b) => ({
      user_id: user.id,
      category_id: b.category_id,
      month: monthStart,
      amount: b.amount,
    })),
    { onConflict: "user_id,category_id,month", ignoreDuplicates: true }
  )

  revalidatePath("/dashboard", "layout")
}
