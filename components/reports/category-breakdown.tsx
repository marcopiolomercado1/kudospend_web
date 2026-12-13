import { ChevronDown } from "lucide-react"

import { getCategoryIcon } from "@/lib/category-icons"
import { getMoney } from "@/lib/data/currency"
import type { PeriodSummary } from "@/lib/data/summary"

type Cat = PeriodSummary["by_category"][number]
type Fmt = (n: number) => string

function Row({
  cat,
  total,
  max,
  chevron,
  money,
}: {
  cat: Cat
  total: number
  max: number
  chevron: boolean
  money: Fmt
}) {
  const Icon = getCategoryIcon(cat.name)
  const pct = total > 0 ? Math.round((cat.total / total) * 100) : 0

  return (
    <div className="flex items-center gap-3 p-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-sm font-medium">{cat.name}</p>
          <p className="shrink-0 text-sm tabular-nums">
            {money(cat.total)}{" "}
            <span className="text-xs text-muted-foreground">{pct}%</span>
          </p>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${max > 0 ? (cat.total / max) * 100 : 0}%` }}
          />
        </div>
      </div>
      {chevron && (
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      )}
    </div>
  )
}

function ChildRow({
  name,
  amount,
  parentTotal,
  money,
}: {
  name: string
  amount: number
  parentTotal: number
  money: Fmt
}) {
  const pct = parentTotal > 0 ? Math.round((amount / parentTotal) * 100) : 0
  return (
    <li className="flex items-baseline justify-between gap-2 py-1.5 pr-4 pl-16 text-sm">
      <span className="truncate">{name}</span>
      <span className="shrink-0 tabular-nums">
        {money(amount)}{" "}
        <span className="text-xs text-muted-foreground">{pct}%</span>
      </span>
    </li>
  )
}

export async function CategoryBreakdown({
  categories,
  total,
}: {
  categories: PeriodSummary["by_category"]
  total: number
}) {
  const { money } = await getMoney()

  if (categories.length === 0) {
    return (
      <p className="p-6 text-center text-sm text-muted-foreground">
        No expenses in this period.
      </p>
    )
  }

  const max = Math.max(...categories.map((c) => c.total))

  return (
    <ul className="divide-y">
      {categories.map((c) => (
        <li key={c.category_id ?? "uncategorized"}>
          {c.children.length > 0 ? (
            <details className="group">
              <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <Row cat={c} total={total} max={max} chevron money={money} />
              </summary>
              <ul className="border-t bg-muted/30 py-1">
                {c.direct > 0 && (
                  <ChildRow
                    name={`${c.name} (general)`}
                    amount={c.direct}
                    parentTotal={c.total}
                    money={money}
                  />
                )}
                {c.children.map((k) => (
                  <ChildRow
                    key={k.category_id}
                    name={k.name}
                    amount={k.total}
                    parentTotal={c.total}
                    money={money}
                  />
                ))}
              </ul>
            </details>
          ) : (
            <Row
              cat={c}
              total={total}
              max={max}
              chevron={false}
              money={money}
            />
          )}
        </li>
      ))}
    </ul>
  )
}
