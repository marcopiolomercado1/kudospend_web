"use client"

import { useTransition } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import {
  ChevronDown,
  LogOut,
  MessageSquare,
  Moon,
  Sun,
  Tags,
  UserRound,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { logout } from "@/lib/actions/auth"
import { initials } from "@/lib/initials"
import { cn } from "@/lib/utils"

function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground",
        className
      )}
    >
      {initials(name)}
    </span>
  )
}

export function UserMenu({ name, email }: { name: string; email: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [, startTransition] = useTransition()
  const dark = resolvedTheme === "dark"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <Avatar name={name} />
        <span className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full border bg-background">
          <ChevronDown className="size-3" />
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar name={name} className="size-10" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => router.push("/dashboard/profile")}>
          <UserRound className="size-4" />
          Edit profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/dashboard/categories")}>
          <Tags className="size-4" />
          Categories
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            router.push(
              `/dashboard/feedback?from=${encodeURIComponent(pathname)}`
            )
          }
        >
          <MessageSquare className="size-4" />
          Send feedback
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme(dark ? "light" : "dark")}>
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          {dark ? "Light mode" : "Dark mode"}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={() => startTransition(() => logout())}
        >
          <LogOut className="size-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
