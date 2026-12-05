import Link from "next/link"
import { Circle, CircleCheck, X } from "lucide-react"

import { ProgressBar } from "@/components/budgets/progress-bar"
import { Button, buttonVariants } from "@/components/ui/button"
import { dismissChecklist } from "@/lib/actions/onboarding"
import type { Onboarding } from "@/lib/data/onboarding"
import { cn } from "@/lib/utils"

const STEPS = [
  {
    key: "transaction",
    title: "Log your first transaction",
    body: "It takes a few seconds, and it starts your streak.",
    href: "/dashboard/transactions",
    cta: "Add transaction",
  },
  {
    key: "budget",
    title: "Set a monthly budget",
    body: "Pick a category and a limit. You'll get an alert at 80%.",
    href: "/dashboard/budgets",
    cta: "Set budget",
  },
  {
    key: "goal",
    title: "Create a savings goal",
    body: "A trip fund, an emergency cushion, anything you're working toward.",
    href: "/dashboard/goals",
    cta: "Create goal",
  },
] as const

export function Checklist({ status }: { status: Onboarding }) {
  const done = STEPS.filter((s) => status[s.key]).length
  if (status.dismissed || done === STEPS.length) return null

  const nextKey = STEPS.find((s) => !status[s.key])?.key

  return (
    <section className="rounded-xl border bg-card">
      <div className="flex flex-col gap-3 border-b p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-heading font-medium">Get started</h2>
            <p className="text-xs text-muted-foreground">
              {done} of {STEPS.length} done
            </p>
          </div>
          <form action={dismissChecklist}>
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              aria-label="Dismiss checklist"
            >
              <X className="size-4" />
            </Button>
          </form>
        </div>
        <ProgressBar pct={done / STEPS.length} variant="goal" />
      </div>

      <ol className="divide-y">
        {STEPS.map((s) => {
          const isDone = status[s.key]
          return (
            <li key={s.key} className="flex items-start gap-3 p-4">
              {isDone ? (
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-500" />
              ) : (
                <Circle className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-sm font-medium",
                    isDone && "text-muted-foreground line-through"
                  )}
                >
                  {s.title}
                </p>
                {!isDone && (
                  <p className="text-xs text-muted-foreground">{s.body}</p>
                )}
              </div>
              {!isDone && (
                <Link
                  href={s.href}
                  className={buttonVariants({
                    size: "sm",
                    variant: s.key === nextKey ? "default" : "outline",
                  })}
                >
                  {s.cta}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
