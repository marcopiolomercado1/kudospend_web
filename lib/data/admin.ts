import { cache } from "react"

import { createClient } from "@/lib/supabase/server"

export const isAdmin = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase
    .from("profiles")
    .select("is_admin")
    .maybeSingle()
  return data?.is_admin === true
})
