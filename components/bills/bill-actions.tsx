"use client"

import { useTransition } from "react"
import { Loader2, Pause, Play, Star, Trash2, Trophy } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { deleteBill, setBillActive, settleBill } from "@/lib/actions/bills"
import { useMoney } from "@/components/currency-provider"

export function BillActions({
  id,
  name,
  nextDue,
  active,
  compact = false,
}: {
  id: string
  name: string
  nextDue: string
  active: boolean
  compact?: boolean // dashboard widget: only Mark paid and Skip
}) {
  const [pending, startTransition] = useTransition()
  const { money } = useMoney()

  function settle(pay: boolean) {
    startTransition(async () => {
      const res = await settleBill(id, nextDue, pay)
      if (res.error) {
        toast.error(res.error)
        return
      }
      if (!pay) {
        toast(`Skipped ${name}`)
        return
      }
      toast.success(`${name} paid: ${money(res.amount ?? 0)}`)
      if ((res.points ?? 0) > 0) {
        toast.success(`+${res.points} kudos`, {
          icon: <Star className="size-4 fill-primary text-primary" />,
        })
      }
      res.badges?.forEach((b) =>
        toast(`Badge unlocked: ${b}`, {
          icon: <Trophy className="size-4 text-primary" />,
        })
      )
    })
  }

  function togglePause() {
    startTransition(async () => {
      const res = await setBillActive(id, !active)
      if (res?.error) toast.error(res.error)
    })
  }

  function remove() {
    if (
      !window.confirm(
        `Delete "${name}"? Payments you already logged stay in your history.`
      )
    ) {
      return
    }
    startTransition(async () => {
      const res = await deleteBill(id)
      if (res?.error) toast.error(res.error)
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {active && (
        <>
          <Button size="sm" onClick={() => settle(true)} disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            Mark paid
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => settle(false)}
            disabled={pending}
          >
            Skip
          </Button>
        </>
      )}
      {!compact && (
        <>
          <Button
            variant="ghost"
            size="icon"
            aria-label={active ? `Pause ${name}` : `Resume ${name}`}
            onClick={togglePause}
            disabled={pending}
          >
            {active ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${name}`}
            onClick={remove}
            disabled={pending}
          >
            <Trash2 className="size-4" />
          </Button>
        </>
      )}
    </div>
  )
}
