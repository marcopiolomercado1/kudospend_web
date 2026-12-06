"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeftRight,
  CalendarClock,
  FileText,
  LayoutDashboard,
  PiggyBank,
  Target,
  Trophy,
} from "lucide-react"

import { cn } from "@/lib/utils"

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/dashboard/transactions",
    label: "Transactions",
    icon: ArrowLeftRight,
  },
  { href: "/dashboard/budgets", label: "Budgets", icon: Target },
  { href: "/dashboard/bills", label: "Bills", icon: CalendarClock },
  { href: "/dashboard/goals", label: "Goals", icon: PiggyBank },
  { href: "/dashboard/reports", label: "Reports", icon: FileText },
  { href: "/dashboard/badges", label: "Badges", icon: Trophy },
]

export function AppNav() {
  const pathname = usePathname()

  return (
    <nav className="flex min-w-0 items-center gap-1 overflow-x-auto">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
            pathname === href
              ? "bg-muted font-medium text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Icon className="size-4" />
          <span className="hidden sm:inline">{label}</span>
        </Link>
      ))}
    </nav>
  )
}
