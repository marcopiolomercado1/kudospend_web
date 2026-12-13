"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { isCurrency } from "@/lib/currency"

export type ProfileState = { error?: string; success?: boolean } | undefined

export async function updateProfile(
  _prev: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Enter your name." }
  if (name.length > 60) return { error: "Keep your name under 60 characters." }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "You're signed out. Log in again." }

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: name })
    .eq("id", user.id)
  if (error) return { error: error.message }

  revalidatePath("/dashboard", "layout")
  return { success: true }
}

export async function updateCurrency(
  code: string
): Promise<{ error?: string } | undefined> {
  if (!isCurrency(code)) return { error: "Pick a currency from the list." }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "You're signed out. Log in again." }

  const { error } = await supabase
    .from("profiles")
    .update({ currency: code })
    .eq("id", user.id)
  if (error) return { error: error.message }

  revalidatePath("/dashboard", "layout")
  return undefined
}
