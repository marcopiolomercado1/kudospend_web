import Link from "next/link"
import { Star } from "lucide-react"

import { AppNav } from "@/components/app-nav"
import { CurrencyProvider } from "@/components/currency-provider"
import { MobileNav } from "@/components/mobile-nav"
import { UserMenu } from "@/components/user-menu"
import { getCurrency } from "@/lib/data/currency"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const [
    {
      data: { user },
    },
    { data: profile },
    currency,
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("profiles").select("display_name").maybeSingle(),
    getCurrency(),
  ])

  const email = user?.email ?? ""
  const name = profile?.display_name || email.split("@")[0] || "Account"

  return (
    <CurrencyProvider currency={currency}>
      <div className="min-h-svh">
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60 print:hidden">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 p-3 sm:p-4">
            <div className="flex items-center gap-1">
              <MobileNav />
              <Link
                href="/dashboard"
                className="flex items-center gap-2 font-heading font-semibold"
              >
                <Star className="size-5 fill-primary text-primary" />
                Kudospend
              </Link>
            </div>
            <AppNav />
            <UserMenu name={name} email={email} />
          </div>
        </header>
        <main className="mx-auto max-w-5xl p-4 md:p-6">{children}</main>
      </div>
    </CurrencyProvider>
  )
}
