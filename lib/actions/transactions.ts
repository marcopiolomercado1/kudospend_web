"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type Kudos = { points: number; streak: number; badges: string[] }
export type TxState =
  { error?: string; success?: boolean; kudos?: Kudos } | undefined

type Supabase = Awaited<ReturnType<typeof createClient>>

async function snapshot(supabase: Supabase) {
  const [{ data: profile }, { data: badges }] = await Promise.all([
    supabase.from("profiles").select("points, current_streak").maybeSingle(),
    supabase.from("user_badges").select("badge_id, badges(name)"),
  ])

  const rows = (badges ?? []) as unknown as {
    badge_id: string
    badges: { name: string } | null
  }[]

  return {
    points: profile?.points ?? 0,
    streak: profile?.current_streak ?? 0,
    badges: new Map(
      rows.map((b) => [b.badge_id, b.badges?.name ?? "New badge"])
    ),
  }
}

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
  const before = await snapshot(supabase)

  const { error } = await supabase.from("transactions").insert({
    type,
    amount,
    category_id: categoryId || null,
    note: note || null,
    date: date || undefined,
  })
  if (error) return { error: error.message }

  const after = await snapshot(supabase)
  const points = after.points - before.points
  const newBadges = Array.from(after.badges)
    .filter(([id]) => !before.badges.has(id))
    .map(([, name]) => name)

  revalidatePath("/dashboard", "layout")

  return {
    success: true,
    kudos:
      points > 0 || newBadges.length > 0
        ? { points, streak: after.streak, badges: newBadges }
        : undefined,
  }
}

export async function deleteTransaction(formData: FormData) {
  const id = String(formData.get("id") ?? "")
  if (!id) return

  const supabase = await createClient()
  await supabase.from("transactions").delete().eq("id", id)
  revalidatePath("/dashboard", "layout")
}
