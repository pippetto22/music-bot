import type { Metadata } from "next";
import Link from "next/link";
import { Bars } from "@/components/charts/charts";
import { DeadlineList } from "@/components/deadline-list";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, Progress } from "@/components/ui/display";
import { listRecords, relationOptions } from "@/core/data";
import { upcoming } from "@/core/deadlines";
import { newRecordHref } from "@/core/registry";
import { countdown, formatDay, plusDays, weekOf } from "@/lib/dates";
import { formatMinutes, plural } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { academicSummary } from "@/modules/academic/data";
import { ExamRows } from "@/modules/academic/exam-rows";
import { Focus } from "@/modules/command-center/focus";
import { Greeting } from "@/modules/command-center/greeting";
import { QuickNote } from "@/modules/command-center/quick-note";
import { goalsWithProgress, habitsThisWeek, periodStats } from "@/modules/goals/data";
import { HabitGrid } from "@/modules/goals/habit-week";
import { projectProgress } from "@/modules/projects/logic";
import { projectStats } from "@/modules/projects/project-progress";
import { completedTasks, openTasks } from "@/modules/tasks/data";

export const metadata: Metadata = { title: { absolute: "Command Center · Personal OS" } };

async function recentNotes() {
  const { data, error } = await (await createClient()).from("notes").select("id, title").order("created_at", { ascending: false }).limit(3);
  if (error) throw new Error(`Could not load notes: ${error.message}`);
  return data;
}

const requestTime = () => Date.now();

export default async function CommandCenter() {
  const { profile, today, weekStartsOn } = await requireUser();
  const week = weekOf(today, weekStartsOn);
  const [open, done, relations, deadlines, projects, stats, goals, habits, academic, thisWeek, notes] = await Promise.all([
    openTasks(), completedTasks({ since: plusDays(today, -1), limit: 100 }), relationOptions(["tasks"]), upcoming(today, 30), listRecords("projects"), projectStats(),
    goalsWithProgress(), habitsThisWeek(), academicSummary(), periodStats(week[0]!, week[6]!), recentNotes(),
  ]);
  const active = projects.filter((p) => p.status === "active");
  // Closest first: these are the ones today's work moves.
  const order = ["short", "medium", "long"];
  const current = goals.filter((g) => g.status === "active").toSorted((a, b) => order.indexOf(a.horizon) - order.indexOf(b.horizon)).slice(0, 5);
  const exams = academic.exams.filter((e) => e.status !== "completed").slice(0, 3);
  const { applications, essays } = academic;

  return (
    <>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><Greeting name={profile.display_name} now={requestTime()} /></div>
        <nav aria-label="Quick actions" className="flex flex-wrap gap-2">
          <Button asChild><Link href={newRecordHref("study_sessions")}>Log study</Link></Button>
          <Button asChild><Link href={newRecordHref("projects")}>New project</Link></Button>
          <Button asChild><Link href={newRecordHref("startups")}>New idea</Link></Button>
        </nav>
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 space-y-4">
          <Focus tasks={[...open, ...done]} relations={relations} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader title="Active projects" action={<Button asChild variant="ghost" size="sm"><Link href="/projects">All</Link></Button>} />
              {active.length ? (
                <ul className="px-2 pb-2">
                  {active.slice(0, 5).map((p) => (
                    <li key={p.id}><Link href={`/projects/${p.id}`} className="block rounded-lg px-2 py-1.5 hover:bg-hover">
                      <span className="flex items-baseline justify-between gap-3"><span className="truncate">{String(p.title)}</span>{p.end_date && <span className="shrink-0 text-ui text-ink-3">{countdown(String(p.end_date), today)}</span>}</span>
                      <Progress value={projectProgress(stats.get(p.id))} label={`Progress of ${String(p.title)}`} />
                    </Link></li>
                  ))}
                </ul>
              ) : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">No active projects. <Link href={newRecordHref("projects")} className="text-info underline underline-offset-2 hover:decoration-2">Start one</Link>.</p>}
            </Card>
            <Card>
              <CardHeader title="Current goals" action={<Button asChild variant="ghost" size="sm"><Link href="/goals">Goal map</Link></Button>} />
              {current.length ? (
                <ul className="px-2 pb-2">
                  {current.map((g) => <li key={g.id}><Link href={`/goals/goals/${g.id}`} className="block rounded-lg px-2 py-1.5 hover:bg-hover"><span className="block truncate">{g.title}</span><Progress value={g.progress} label={`Progress of ${g.title}`} /></Link></li>)}
                </ul>
              ) : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">No goals yet. <Link href={newRecordHref("goals")} className="text-info underline underline-offset-2 hover:decoration-2">Set the first one</Link>.</p>}
            </Card>
          </div>
          <Card>
            <CardHeader title="This week" meta={`${plural(thisWeek.tasks, "task")} done, ${formatMinutes(thisWeek.minutes)} studied`} />
            <div className="grid gap-6 p-4 pt-2 sm:grid-cols-2">
              <div><h3 className="mb-1 text-ui text-ink-3">Tasks completed</h3><Bars className="h-32" caption="Tasks completed per day this week" series={[{ key: "tasks", name: "Tasks", color: 1 }]} format={{ kind: "number", unit: ["task", "tasks"] }} data={thisWeek.days.map((d) => ({ label: formatDay(d.day, "EEE"), title: formatDay(d.day, "EEEE d MMMM"), tasks: d.tasks }))} /></div>
              <div><h3 className="mb-1 text-ui text-ink-3">Time studied</h3><Bars className="h-32" caption="Time studied per day this week" series={[{ key: "minutes", name: "Study time", color: 2 }]} format={{ kind: "minutes" }} data={thisWeek.days.map((d) => ({ label: formatDay(d.day, "EEE"), title: formatDay(d.day, "EEEE d MMMM"), minutes: d.minutes }))} /></div>
            </div>
          </Card>
        </div>
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader title="Upcoming deadlines" meta="30 days" />
            {deadlines.length ? <DeadlineList deadlines={deadlines.slice(0, 6)} today={today} /> : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">Nothing due. Deadlines from applications, exams, projects and trips appear here.</p>}
            {deadlines.length > 6 && <Link href="/tasks?view=month" className="block border-t px-4 py-2 text-ui text-ink-3 hover:text-ink">{deadlines.length - 6} more in the calendar</Link>}
          </Card>
          <QuickNote recent={notes} />
          <Card>
            <CardHeader title="Habits" action={<Button asChild variant="ghost" size="sm"><Link href="/goals/habits">Edit</Link></Button>} />
            {habits.length ? <HabitGrid habits={habits} compact /> : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">No habits yet. <Link href={newRecordHref("habits")} className="text-info underline underline-offset-2 hover:decoration-2">Add one</Link> that serves a goal.</p>}
          </Card>
          <Card>
            <CardHeader title="Academic progress" action={<Button asChild variant="ghost" size="sm"><Link href="/academic">Open</Link></Button>} />
            {exams.length > 0 && <ExamRows exams={exams} today={today} />}
            {(applications.total > 0 || essays.total > 0) && (
              <dl className="grid grid-cols-2 gap-3 border-t px-4 py-3">
                <div><dt className="text-ui text-ink-3">Applications sent</dt><dd className="font-semibold">{applications.submitted} of {applications.total}</dd></div>
                <div><dt className="text-ui text-ink-3">Essays final</dt><dd className="font-semibold">{essays.final} of {essays.total}</dd></div>
              </dl>
            )}
            {exams.length === 0 && applications.total === 0 && essays.total === 0 && <p className="px-4 pt-1 pb-4 text-ui text-ink-3">Add an <Link href={newRecordHref("exams")} className="text-info underline underline-offset-2 hover:decoration-2">exam</Link> or an <Link href={newRecordHref("applications")} className="text-info underline underline-offset-2 hover:decoration-2">application</Link> to follow it here.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}
