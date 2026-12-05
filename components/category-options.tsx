export type CategoryOption = {
  id: string
  name: string
  parent_id: string | null
}

// A parent with children becomes a group: "Food (general)" plus its subcategories.
// A parent without children is a plain option.
export function CategoryOptions({
  categories,
}: {
  categories: CategoryOption[]
}) {
  const parents = categories.filter((c) => !c.parent_id)

  return (
    <>
      {parents.map((p) => {
        const kids = categories.filter((c) => c.parent_id === p.id)

        if (kids.length === 0) {
          return (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          )
        }

        return (
          <optgroup key={p.id} label={p.name}>
            <option value={p.id}>{p.name} (general)</option>
            {kids.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </optgroup>
        )
      })}
    </>
  )
}
