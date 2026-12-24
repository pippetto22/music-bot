# Architecture and decisions

```
Browser ──► Next.js server ──► Supabase (Postgres + Auth)
            pages, actions      Row Level Security on every table
```

The browser never talks to Supabase. Pages are rendered on the server, changes go through server actions, and the session lives in an httpOnly cookie.

## Where things are

```
src/core/         the engine: registry, field types, validation, reading, saving, search, deadlines
src/modules/      one folder per module: its definition, plus what is special about it
src/components/   ui (basics), records (generated lists, forms and pages), shell (navigation, palette)
src/app/          routes, mostly thin
src/lib/          dates, formatting, session, Supabase client, the AI seam
supabase/         migrations: the only way the database changes
tests/            unit, db, e2e
```

## Decisions

**1. Modules are described, not programmed.** The app has about 40 kinds of record. Writing forms, lists, validation and pages for each would be thousands of lines that slowly drift apart. Instead a `CollectionDef` says which fields a record has, and the engine generates navigation, forms, validation, lists, boards, record pages, search and deadlines. Screens that deserve their own design (Tasks, notes, the overviews) are written by hand.
*Cost:* the generated screens look alike, and an unusual screen means leaving the generator. That is supported: see `overviews.tsx` and `widgets.tsx`.

**2. One table per kind of record, not one flexible table.** Real columns, constraints and foreign keys keep years of data trustworthy. `tests/db/contract.test.ts` proves that definitions and tables agree.

**3. The database enforces privacy, not the app.** Every table has Row Level Security with one rule: the owner. `private.setup_owned_table()` applies it, so it cannot be forgotten, and `tests/db/security.test.ts` checks every table. References include the owner (`private.add_ref()`), so a record cannot even point at someone else's. There is no admin key anywhere in the app.

**4. Validation happens twice, from one definition.** The form checks for quick feedback, the server action checks again because browsers cannot be trusted, and database constraints are the last word.

**5. Rules about data live in the database.** Finishing a recurring task creates the next one, renaming a note updates the links to it, and progress is calculated in views. It holds whichever screen makes the change.

**6. Progress is measured or not shown.** Projects count milestones and tasks. Goals use a metric, or the work beneath them, and a child that is not measured yet counts as zero. Where there is nothing to measure the app says "Not measured yet", because 0% would be a claim.

**7. Days are days.** Due dates are plain dates (`2027-03-01`), never timestamps, and "today" follows the time zone in your profile. A deadline does not move when you travel.

**8. The portfolio is the only public door.** Visitors get exactly what one database function, `get_public_portfolio`, returns: chosen profile fields and items marked public, and only while publishing is on. Private notes on a public item are not part of it.

**9. Backups include new tables by themselves.** Export and restore look up the tables in the database, so a module added next year is covered without extra work.

**10. AI is a seam, not a feature.** `src/lib/ai/provider.ts` defines what a provider must do, and nothing calls it yet. It returns `null` when none is set up, and features must then stay hidden.

**11. Everything loads per page, without a client-side cache.** One person's data is small, and server rendering keeps one source of truth. Lists stop at a limit and say so (`LIST_LIMIT`). Quick actions update the screen at once and roll back if saving fails.

## Security summary

- Private by default: `src/proxy.ts` sends signed-out visitors to the sign-in page for everything not on a short public list. Pages, actions and the database each check again.
- Strict Content Security Policy, no framing, no third-party scripts, fonts served from the app itself.
- Markdown is rendered without raw HTML, and links that could run code are removed.
- After a password change, sessions on other devices end.
- Two-factor sign-in is not built yet: see the roadmap.
