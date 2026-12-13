import { CurrencyForm } from "@/components/profile/currency-form"
import { ProfileForm } from "@/components/profile/profile-form"
import { getCurrency } from "@/lib/data/currency"
import { createClient } from "@/lib/supabase/server"

export default async function ProfilePage() {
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

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <h1 className="font-heading text-2xl font-semibold">Profile</h1>

      <section className="rounded-xl border bg-card p-5">
        <ProfileForm
          name={profile?.display_name ?? ""}
          email={user?.email ?? ""}
        />
      </section>

      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-heading font-medium">Currency</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          Changes how amounts are shown across the app. Your existing amounts
          are not converted.
        </p>
        <CurrencyForm current={currency} />
      </section>
    </div>
  )
}
