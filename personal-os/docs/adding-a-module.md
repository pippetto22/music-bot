# Adding a module

Example: a reading list called Books.

**1. Create the table.** `npx supabase migration new books`, then write in the new file:

```sql
create table public.books (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  author text,
  status text not null default 'to_read' check (status in ('to_read', 'reading', 'finished')),
  rating smallint check (rating between 1 and 5),
  goal_id uuid,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.books');                    -- ownership and privacy
select private.add_ref('public.books', 'goal_id', 'public.goals');   -- a safe link to another table
```

`setup_owned_table` is not optional: without it, nobody can read the table. Apply it with `npx supabase migration up`, then run `npm run db:types`.

**2. Describe it** in `src/modules/books/module.ts`:

```ts
import { BookOpen } from "lucide-react";
import type { ModuleDef } from "@/core/types";
import { f } from "@/core/fields";

export const books: ModuleDef = {
  id: "books",
  name: "Books",
  description: "What you read and what stays with you.",
  icon: BookOpen,
  href: "/books",
  home: "books", // the module opens straight on this list
  collections: [{
    id: "books", // the table name
    label: { one: "Book", many: "Books" },
    description: "Your reading list.",
    icon: BookOpen,
    searchable: true,
    titleField: "title",
    columns: ["author", "status", "rating"],
    filters: ["status"],
    boardBy: "status",
    sort: { field: "created_at", ascending: false },
    detail: { documents: ["notes"] }, // gives each book its own page
    empty: "Add the book you want to read next.",
    fields: [
      f.text("title", "Title", { required: true }),
      f.text("author", "Author"),
      f.select("status", "Status", ["to_read:To read:muted", "reading:Reading:info", "finished:Finished:success"]),
      f.rating("rating", "Rating"),
      f.relation("goal_id", "Goal", "goals"),
      f.markdown("notes", "Notes"),
    ],
  }],
};
```

**3. Register it** in the list in `src/core/registry.ts`.

That is all: navigation, forms, validation, list, board, pages, search, filters and backups now include it. Run `npm run test:db`, which checks the definition against the table, and `npm run test:e2e`, which creates, edits and deletes a book in a browser.

## Going further

- **Several kinds of record:** more collections in the same module, with `nav: true` for those in the menu. Leave out `home`, and the module gets an overview page.
- **Records inside records:** list the child under the parent's `detail.related`, and it becomes a tab.
- **Deadlines** on the dashboard and calendar: add `deadline`.
- **Your own overview:** a component in `src/modules/overviews.tsx`.
- **An extra card on a record's page:** `src/modules/widgets.tsx`.
- Every option is explained in `src/core/types.ts`.
