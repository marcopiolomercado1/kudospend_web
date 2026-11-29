import Link from "next/link"
import { Star } from "lucide-react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6">
      <Link
        href="/"
        className="flex items-center gap-2 font-heading text-lg font-semibold"
      >
        <Star className="size-5 fill-primary text-primary" />
        Kudospend
      </Link>
      {children}
    </div>
  )
}
