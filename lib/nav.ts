import {
  ArrowLeftRight,
  CalendarClock,
  FileText,
  LayoutDashboard,
  PiggyBank,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react"

export type NavItem = { href: string; label: string; icon: LucideIcon }

const dashboard: NavItem = {
  href: "/dashboard",
  label: "Dashboard",
  icon: LayoutDashboard,
}
const reports: NavItem = {
  href: "/dashboard/reports",
  label: "Reports",
  icon: FileText,
}
const transactions: NavItem = {
  href: "/dashboard/transactions",
  label: "Transactions",
  icon: ArrowLeftRight,
}
const bills: NavItem = {
  href: "/dashboard/bills",
  label: "Bills",
  icon: CalendarClock,
}
const budgets: NavItem = {
  href: "/dashboard/budgets",
  label: "Budgets",
  icon: Target,
}
const goals: NavItem = {
  href: "/dashboard/goals",
  label: "Goals",
  icon: PiggyBank,
}
const badges: NavItem = {
  href: "/dashboard/badges",
  label: "Badges",
  icon: Trophy,
}

// the desktop tab bar
export const NAV_ITEMS: NavItem[] = [
  dashboard,
  transactions,
  budgets,
  bills,
  goals,
  reports,
  badges,
]

// the mobile menu
export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  { label: "Overview", items: [dashboard, reports] },
  { label: "Money", items: [transactions, bills, budgets] },
  { label: "Goals", items: [goals, badges] },
]

// The dashboard link only matches itself; the others also match their sub-pages.
export const isActive = (pathname: string, href: string) =>
  href === "/dashboard"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`)
