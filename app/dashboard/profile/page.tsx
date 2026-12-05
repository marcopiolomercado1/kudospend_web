import { ProfileForm } from "@/components/profile/profile-form"
import { createClient } from "@/lib/supabase/server"

export default async function ProfilePage() {
  const supabase = await createClient()
  const [
    {
      data: { user },
    },
    { data: profile },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("profiles").select("display_name").maybeSingle(),
  ])

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-semibold">Profile</h1>
      <section className="max-w-md rounded-xl border bg-card p-5">
        <ProfileForm
          name={profile?.display_name ?? ""}
          email={user?.email ?? ""}
        />
      </section>
    </div>
  )
}
