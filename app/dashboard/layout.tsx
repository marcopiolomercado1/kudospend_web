import Link from "next/link"
import { Star } from "lucide-react"

import { AppNav } from "@/components/app-nav"
import { Button } from "@/components/ui/button"
import { logout } from "@/lib/actions/auth"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 p-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-heading font-semibold"
          >
            <Star className="size-5 fill-primary text-primary" />
            <span className="hidden sm:inline">Kudospend</span>
          </Link>
          <AppNav />
          <form action={logout}>
            <Button type="submit" variant="ghost" size="sm">
              Log out
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4 md:p-6">{children}</main>
    </div>
  )
}
