import Link from "next/link"
import { Flame, PiggyBank, Receipt, Star, Target, Trophy } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

const features = [
  {
    icon: Receipt,
    title: "Log in seconds",
    body: "Add an expense in a few taps. Fast logging is what keeps the habit alive.",
  },
  {
    icon: Target,
    title: "Budgets that guide you",
    body: "Set monthly limits per category and see your progress at a glance.",
  },
  {
    icon: Flame,
    title: "Streaks and kudos",
    body: "Earn points and badges for staying consistent, not for how much you earn.",
  },
  {
    icon: PiggyBank,
    title: "Savings goals",
    body: "Save toward what matters, like a trip fund, and watch it fill up.",
  },
]

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between p-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-lg font-semibold"
        >
          <Star className="size-5 fill-primary text-primary" />
          Kudospend
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
            Log in
          </Link>
          <Link href="/register" className={buttonVariants()}>
            Get started
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-6 py-20 text-center md:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
            <Trophy className="size-3.5" />
            Earn kudos for smart spending
          </span>
          <h1 className="max-w-2xl font-heading text-4xl font-semibold tracking-tight md:text-6xl">
            Spend smart. Get kudos for it.
          </h1>
          <p className="max-w-xl text-balance text-muted-foreground md:text-lg">
            Track your money, hit your budgets, and build streaks that make
            saving feel like a win instead of a chore.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/register" className={buttonVariants({ size: "lg" })}>
              Start for free
            </Link>
            <Link
              href="/login"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              I have an account
            </Link>
          </div>
        </section>

        <section className="mx-auto grid max-w-5xl gap-4 px-6 pb-20 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="flex flex-col gap-3 rounded-xl border bg-card p-6"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <h2 className="font-heading font-medium">{title}</h2>
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </section>

        <section className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 pb-24 text-center">
          <h2 className="font-heading text-2xl font-semibold md:text-3xl">
            Ready to earn your first kudos?
          </h2>
          <Link href="/register" className={buttonVariants({ size: "lg" })}>
            Create your free account
          </Link>
        </section>
      </main>

      <footer className="border-t p-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Kudospend
      </footer>
    </div>
  )
}
