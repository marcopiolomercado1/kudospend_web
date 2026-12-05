import { createClient } from "@/lib/supabase/server"

export type Onboarding = {
  transaction: boolean
  budget: boolean
  goal: boolean
  dismissed: boolean
}

export async function getOnboarding(): Promise<Onboarding> {
  const supabase = await createClient()

  const [tx, budget, goal, profile] = await Promise.all([
    supabase.from("transactions").select("id").limit(1),
    supabase.from("budgets").select("id").limit(1),
    supabase.from("goals").select("id").limit(1),
    supabase.from("profiles").select("onboarding_dismissed").maybeSingle(),
  ])
  if (profile.error)
    console.error("onboarding:", profile.error.message, profile.error.code)

  return {
    transaction: (tx.data?.length ?? 0) > 0,
    budget: (budget.data?.length ?? 0) > 0,
    goal: (goal.data?.length ?? 0) > 0,
    dismissed: profile.data?.onboarding_dismissed ?? false,
  }
}
