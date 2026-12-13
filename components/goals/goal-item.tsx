import { CircleCheck, PiggyBank } from "lucide-react"

import { ProgressBar } from "@/components/budgets/progress-bar"
import { AddToGoalForm } from "@/components/goals/add-to-goal-form"
import { DeleteGoalButton } from "@/components/goals/delete-goal-button"
import { WithdrawForm } from "@/components/goals/withdraw-form"
import { deleteGoal } from "@/lib/actions/goals"
import { daysUntil } from "@/lib/format"
import type { CategoryOption } from "@/components/category-options"
import { getMoney } from "@/lib/data/currency"

export type GoalRow = {
  id: string
  name: string
  target_amount: number
  saved_amount: number
  deadline: string | null
  completed_at: string | null
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

export async function GoalItem({
  goal,
  categories,
}: {
  goal: GoalRow
  categories: CategoryOption[]
}) {
  const { money } = await getMoney()
  const target = Number(goal.target_amount)
  const saved = Number(goal.saved_amount)
  const pct = target > 0 ? saved / target : 0
  const full = saved >= target
  const reached = !!goal.completed_at || full
  const remaining = Math.max(target - saved, 0)
  const days = goal.deadline ? daysUntil(goal.deadline) : null

  let hint: string | null = null
  if (!full && days !== null) {
    if (days < 0) hint = `Deadline passed ${plural(-days, "day")} ago`
    else if (days === 0) hint = "Due today"
    else {
      const weeks = Math.max(1, Math.ceil(days / 7))
      hint = `${plural(days, "day")} left · about ${money(remaining / weeks)} per week to stay on track`
    }
  }

  return (
    <li className="flex flex-col gap-3 p-5">
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
          <PiggyBank className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading font-medium">{goal.name}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {money(saved)} of {money(target)}
          </p>
        </div>
        {reached && (
          <span className="flex items-center gap-1 text-xs text-emerald-500">
            <CircleCheck className="size-4" />
            Reached
          </span>
        )}
        <form action={deleteGoal}>
          <input type="hidden" name="id" value={goal.id} />
          <DeleteGoalButton />
        </form>
      </div>

      <ProgressBar pct={pct} variant="goal" />

      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}

      {(!full || saved > 0) && (
        <div className="flex flex-col gap-2">
          {!full && <AddToGoalForm goalId={goal.id} />}
          {saved > 0 && (
            <WithdrawForm
              goalId={goal.id}
              saved={saved}
              categories={categories}
            />
          )}
        </div>
      )}
    </li>
  )
}
