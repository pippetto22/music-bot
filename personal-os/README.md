# Personal OS

Your life. Your ambitions. One operating system.

A private web app that answers one question every morning, "what should I focus on right now?", and keeps the rest within reach: tasks, university applications, exams, startups, projects, notes, career, goals and travel.

| Module | What it does |
|---|---|
| Command Center | The next thing to do, today's list, projects, goals, deadlines from every module, habits, quick notes |
| Tasks | Today, week, month, board and history, priorities, subtasks, recurring tasks, "Finish essay friday !high #university" |
| Academic | Applications with requirements, essays, letters and scholarships, SAT and TOEFL progress, subjects, study time |
| Business | Ideas from first thought to growth, a canvas per startup, experiments, customers, competitors, finances |
| Projects | Objectives, milestones, tasks and resources, with progress that is calculated, not typed |
| Knowledge | Markdown notes that link to each other with `[[Title]]`, tags, full-text search |
| Career | Opportunities, experience, skills, contacts, a printable CV, an optional public portfolio |
| Goals | Long-term ambitions connected to projects, habits and today's tasks, weekly and monthly reviews |
| Travel | Trips, itinerary, reservations, expenses against a budget, wishlist |

`Ctrl K` (`⌘K`) opens search, navigation and capture from anywhere.

More: [architecture and decisions](docs/architecture.md) · [design system](docs/design.md) · [adding a module](docs/adding-a-module.md) · [what comes next](docs/roadmap.md)

## Run it on your computer

You need Node 22 or newer and Docker.

```bash
cd personal-os
npm install
npm run db:start              # local Supabase; prints the URL and the publishable key
cp .env.example .env.local    # paste the publishable key into it
npm run dev                   # http://localhost:3000
```

`npm run seed:demo` creates a separate account full of invented data (`demo@example.com` / `demo-password-1`). It refuses to run against anything but a local database.
Emails, such as password resets, are caught locally at http://localhost:15424.

## Put it online

Both services have a free plan that is enough for one person.

**1. Database: [Supabase](https://supabase.com)**

1. Create a project in a region near you, and keep the database password somewhere safe.
2. Create the tables. The project ref is the last part of the dashboard's address.
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref>
   npx supabase db push
   ```
3. Copy the project URL and the *publishable* key (`sb_publishable_…`) from the Connect dialog or Settings → API Keys. The app never needs a secret key: do not give it one.

**2. App: [Vercel](https://vercel.com)**

1. Import the repository and set **Root Directory** to `personal-os`.
2. Add the environment variables, then deploy:

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | `https://<ref>.supabase.co` |
   | `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` |
   | `SITE_URL` | the address of the app, such as `https://my-os.vercel.app` |
   | `ALLOW_SIGNUP` | `true`, for now |

**3. Connect the two, then lock the door**

1. In Supabase, Authentication → URL Configuration: set *Site URL* to your `SITE_URL`, and add `<SITE_URL>/auth/callback**` to *Redirect URLs*.
2. Open the app and create your account.
3. **Close sign-ups.** In Supabase, turn off *Allow new users to sign up* (Authentication → Sign In / Providers; some dashboard versions keep it under Settings). That is the real lock. Then set `ALLOW_SIGNUP` to `false` in Vercel and redeploy, which hides the form.

Good to know:

- Supabase's built-in email only delivers to members of your Supabase team, and only two messages an hour. Sign up with the address of your Supabase account, or add your own SMTP server.
- Emailed links work in the browser that asked for them. To make reset links work in any browser, change the link in the *Reset password* template to `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`.
- Free Supabase projects are paused after a week without use. Your data stays; you resume the project in the dashboard.

## Backups

The free Supabase plan makes **no automatic backups**, so this part is yours: Settings → **Download backup** saves everything in one JSON file. Do it regularly and keep the file somewhere private, since it contains everything you wrote.

**Restore from file** puts it back. It adds what is missing, overwrites what differs, deletes nothing, and either succeeds completely or changes nothing. It also works in a new, empty project. `npx supabase db dump` is a second, technical way to get a copy.

## Checks

```bash
npm run lint
npm run typecheck
npm test              # logic
npm run test:db       # tables, ownership rules, triggers (needs db:start)
npx playwright install chromium   # once
npm run test:e2e      # the real app in a real browser (needs db:start)
```

The browser tests build the app, serve it on port 3100, and create their own accounts in the local database. `npm run db:reset` clears it.

After changing the database: `npm run db:types`.
