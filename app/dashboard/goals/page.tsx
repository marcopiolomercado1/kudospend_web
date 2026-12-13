import { PiggyBank } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { GoalForm } from "@/components/goals/goal-form"
import { GoalItem, type GoalRow } from "@/components/goals/goal-item"
import { manilaToday } from "@/lib/format"
import { getMoney } from "@/lib/data/currency"
import { createClient } from "@/lib/supabase/server"

export default async function GoalsPage() {
  const supabase = await createClient()
  const { money } = await getMoney()

  const [goalRes, catRes] = await Promise.all([
    supabase
      .from("goals")
      .select("id, name, target_amount, saved_amount, deadline, completed_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("id, name, parent_id")
      .eq("type", "expense")
      .order("name"),
  ])

  const goals = ((goalRes.data ?? []) as GoalRow[]).sort(
    (a, b) =>
      Number(Number(a.saved_amount) >= Number(a.target_amount)) -
      Number(Number(b.saved_amount) >= Number(b.target_amount))
  )
  const categories = catRes.data ?? []
  const totalSaved = goals.reduce((s, g) => s + Number(g.saved_amount), 0)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Goals</h1>
        <p className="text-sm text-muted-foreground">
          {goals.length === 0
            ? "Save toward something that matters"
            : `${money(totalSaved)} saved across your goals`}
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-heading font-medium">New goal</h2>
          <GoalForm today={manilaToday()} />
        </section>

        <section className="rounded-xl border bg-card">
          <h2 className="border-b p-4 font-heading font-medium">Your goals</h2>
          {goals.length === 0 ? (
            <EmptyState
              icon={PiggyBank}
              title="No goals yet"
              description="Save toward something that matters, like a trip fund or an emergency cushion. Create your first one with the form."
            />
          ) : (
            <ul className="divide-y">
              {goals.map((g) => (
                <GoalItem key={g.id} goal={g} categories={categories} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
