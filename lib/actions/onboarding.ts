"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

export async function dismissChecklist() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from("profiles")
    .update({ onboarding_dismissed: true })
    .eq("id", user.id)
  revalidatePath("/dashboard", "layout")
}
