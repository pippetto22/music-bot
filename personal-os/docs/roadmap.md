# What comes next

Version 1 is meant to be used for a few weeks before it grows. In order of value:

1. **Installable and offline.** It can be added to a phone's home screen today, but needs a connection.
2. **Reminders** by email or push for deadlines. Needs a scheduled job.
3. **Two-factor sign-in.** Supabase supports it; the app needs the screens.
4. **Automatic backups** to a private store, since the free database plan has none.
5. **Calendar feed**, so deadlines show up in Google or Apple Calendar.
6. **AI features**, once there is enough of your own data to make them useful: a morning plan, essay feedback, questions to your notes. The seam is `src/lib/ai/provider.ts`.
7. **File uploads** for documents. Today records hold links to files kept elsewhere.
8. **A map** for travel. Trips already have coordinates in the database.

Left out on purpose: sharing and teams, streaks and points, and a visual page builder.
