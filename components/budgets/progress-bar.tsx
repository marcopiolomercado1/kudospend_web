import { cn } from "@/lib/utils"

export function ProgressBar({
  pct,
  variant = "budget",
}: {
  pct: number
  variant?: "budget" | "goal"
}) {
  const shown = Math.min(Math.round(pct * 100), 100)
  const color =
    variant === "goal"
      ? pct >= 1
        ? "bg-emerald-500"
        : "bg-primary"
      : pct > 1
        ? "bg-destructive"
        : pct >= 0.8
          ? "bg-amber-500"
          : "bg-primary"

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={shown}
      className="h-2 overflow-hidden rounded-full bg-muted"
    >
      <div
        className={cn("h-full rounded-full transition-all", color)}
        style={{ width: `${shown}%` }}
      />
    </div>
  )
}
