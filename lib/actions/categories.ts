"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

export type CategoryResult = { error?: string } | undefined

function friendly(error: { code?: string; message: string }) {
  if (error.code === "23505")
    return "You already have a subcategory with that name there."
  return error.message
}

export async function addCategory(formData: FormData): Promise<CategoryResult> {
  const parentId = String(formData.get("parent_id") ?? "")
  const name = String(formData.get("name") ?? "").trim()

  if (!parentId) return { error: "Pick a parent category." }
  if (!name) return { error: "Enter a name." }
  if (name.length > 40) return { error: "Keep the name under 40 characters." }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "You're signed out. Log in again." }

  const { data: parent } = await supabase
    .from("categories")
    .select("id, type")
    .eq("id", parentId)
    .maybeSingle()
  if (!parent) return { error: "Parent category not found." }

  const { error } = await supabase
    .from("categories")
    .insert({ user_id: user.id, parent_id: parent.id, name, type: parent.type })
  if (error) return { error: friendly(error) }

  revalidatePath("/dashboard", "layout")
  return undefined
}

export async function renameCategory(
  formData: FormData
): Promise<CategoryResult> {
  const id = String(formData.get("id") ?? "")
  const name = String(formData.get("name") ?? "").trim()

  if (!id) return { error: "Category not found." }
  if (!name) return { error: "Enter a name." }
  if (name.length > 40) return { error: "Keep the name under 40 characters." }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .update({ name })
    .eq("id", id)
    .select("id")
    .maybeSingle()
  if (error) return { error: friendly(error) }
  if (!data) return { error: "Category not found." }

  revalidatePath("/dashboard", "layout")
  return undefined
}

export async function deleteCategory(id: string): Promise<CategoryResult> {
  if (!id) return { error: "Category not found." }

  const supabase = await createClient()
  const { error } = await supabase.from("categories").delete().eq("id", id)
  if (error) return { error: friendly(error) }

  revalidatePath("/dashboard", "layout")
  return undefined
}
