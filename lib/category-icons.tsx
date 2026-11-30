import {
  Utensils,
  Bus,
  Lightbulb,
  ShoppingBag,
  HeartPulse,
  Clapperboard,
  BookOpen,
  Package,
  Tag,
  CircleDollarSign,
  Gift,
  HandCoins,
  Laptop,
  Wallet,
  type LucideIcon,
} from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  Food: Utensils,
  Transport: Bus,
  Bills: Lightbulb,
  Shopping: ShoppingBag,
  Health: HeartPulse,
  Entertainment: Clapperboard,
  Education: BookOpen,
  Salary: Wallet,
  Allowance: HandCoins,
  Freelance: Laptop,
  Gift: Gift,
  "Other income": CircleDollarSign,
  Other: Package,
}

export const getCategoryIcon = (name: string): LucideIcon => ICONS[name] ?? Tag
