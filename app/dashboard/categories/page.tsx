import { AddCategoryForm } from "@/components/categories/add-category-form"
import { ChildCategory } from "@/components/categories/child-category"
import { getCategoryIcon } from "@/lib/category-icons"
import { createClient } from "@/lib/supabase/server"

const SECTIONS = [
  { type: "expense", title: "Expense categories" },
  { type: "income", title: "Income categories" },
] as const

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, type, parent_id")
    .order("name")
  if (error) console.error("categories:", error.message, error.code)
  const cats = data ?? []

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Categories</h1>
        <p className="text-sm text-muted-foreground">
          Add your own subcategories under the defaults. Budgets and reports
          group them with their parent.
        </p>
      </div>

      {SECTIONS.map(({ type, title }) => {
        const parents = cats.filter((c) => c.type === type && !c.parent_id)

        return (
          <section key={type} className="rounded-xl border bg-card">
            <h2 className="border-b p-4 font-heading font-medium">{title}</h2>
            <ul className="divide-y">
              {parents.map((p) => {
                const Icon = getCategoryIcon(p.name)
                const kids = cats.filter((c) => c.parent_id === p.id)

                return (
                  <li key={p.id} className="flex flex-col gap-3 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Icon className="size-4" />
                      </div>
                      <p className="font-heading text-sm font-medium">
                        {p.name}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        Default
                      </span>
                    </div>

                    {kids.length > 0 && (
                      <ul className="ml-12 flex flex-col gap-0.5">
                        {kids.map((k) => (
                          <ChildCategory key={k.id} id={k.id} name={k.name} />
                        ))}
                      </ul>
                    )}

                    <div className="ml-12">
                      <AddCategoryForm parentId={p.id} parentName={p.name} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
