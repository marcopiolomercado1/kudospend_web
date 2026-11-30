import {
  Award,
  Crown,
  Flame,
  PiggyBank,
  Sparkles,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react"

const META: Record<string, { icon: LucideIcon; order: number }> = {
  first_log: { icon: Sparkles, order: 1 },
  streak_3: { icon: Zap, order: 2 },
  streak_7: { icon: Flame, order: 3 },
  streak_30: { icon: Crown, order: 4 },
  first_month_under_budget: { icon: Trophy, order: 5 },
  saved_1000: { icon: PiggyBank, order: 6 },
}

export const badgeIcon = (code: string): LucideIcon => META[code]?.icon ?? Award
export const badgeOrder = (code: string) => META[code]?.order ?? 99
