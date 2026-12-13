import { cache } from "react"

import {
  DEFAULT_CURRENCY,
  isCurrency,
  makeMoney,
  type CurrencyCode,
} from "@/lib/currency"
import { createClient } from "@/lib/supabase/server"

export const getCurrency = cache(async (): Promise<CurrencyCode> => {
  const supabase = await createClient()
  const { data } = await supabase
    .from("profiles")
    .select("currency")
    .maybeSingle()
  const c = data?.currency
  return isCurrency(c) ? c : DEFAULT_CURRENCY
})

export const getMoney = cache(async () => makeMoney(await getCurrency()))
