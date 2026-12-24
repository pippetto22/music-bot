import { CalendarCheck, ChevronRight, Flag, Plus } from "lucide-react";
import Link from "next/link";
import { goalsWithProgress, habitsThisWeek, type GoalWithProgress } from "./data";
import { HabitGrid } from "./habit-week";
import { childrenByParent } from "./logic";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardHeader, EmptyState, PageHeader, Progress } from "@/components/ui/display";
import { listRecords } from "@/core/data";
import { getCollection, newRecordHref } from "@/core/registry";
import { formatDay, monthOf, relativeDay, weekOf } from "@/lib/dates";
import { plural } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { openTasks } from "@/modules/tasks/data";
import { byFocus, type Task } from "@/modules/tasks/logic";

const HORIZON = { long: "Long-term", medium: "Medium-term", short: "Short-term" } as Record<string, string>;

/** Every ambition with the line that connects it to something you can do today. */
export async function GoalsOverview() {
  const { today, weekStartsOn } = await requireUser();
  const [all, habits, tasks, projects, reviews] = await Promise.all([goalsWithProgress(), habitsThisWeek(), openTasks(), listRecords("projects"), listRecords("reviews")]);
  const goals = all.filter((g) => g.status === "active");
  const ids = new Set(goals.map((g) => g.id));
  const children = childrenByParent(goals) as Map<string, GoalWithProgress[]>;
  const order = ["long", "medium", "short"];
  const roots = goals.filter((g) => !g.parent_id || !ids.has(g.parent_id)).toSorted((a, b) => order.indexOf(a.horizon) - order.indexOf(b.horizon));

  // A task serves a goal directly, or through a project that does.
  const projectGoal = new Map(projects.filter((p) => p.status === "active" || p.status === "planned").map((p) => [p.id, p.goal_id as string | null]));
  const goalOf = (t: Task) => t.goal_id ?? (t.project_id ? projectGoal.get(t.project_id) : null);
  const nextTask = (goalId: string) => tasks.filter((t) => !t.parent_id && t.status !== "done" && goalOf(t) === goalId).toSorted(byFocus(today))[0];

  const weekStart = weekOf(today, weekStartsOn)[0]!, monthStart = monthOf(today).start;
  const weekly = reviews.find((r) => r.kind === "weekly" && String(r.period_start) >= weekStart), monthly = reviews.find((r) => r.kind === "monthly" && String(r.period_start) >= monthStart);

  const branch = (goal: GoalWithProgress, depth: number, seen: Set<string>) => {
    if (seen.has(goal.id)) return null;
    const next = new Set(seen).add(goal.id);
    const task = nextTask(goal.id);
    const below = children.get(goal.id) ?? [];
    const habit = habits.filter((h) => h.goal_id === goal.id);
    return (
      <li key={goal.id}>
        <div className="grid items-center gap-x-4 gap-y-1 py-2 sm:grid-cols-[minmax(0,1fr)_11rem]">
          <div className="min-w-0">
            <Link href={`/goals/goals/${goal.id}`} className={depth === 0 ? "font-semibold hover:underline" : "font-medium hover:underline"}>{goal.title}</Link>
            <span className="block text-ui text-ink-3 xl:ml-2 xl:inline">{HORIZON[goal.horizon]}{goal.target_date && `, ${relativeDay(goal.target_date, today)}`}</span>
          </div>
          <Progress value={goal.progress} label={`Progress of ${goal.title}`} />
          {(task || habit.length > 0) && (
            <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-ui text-ink-2 sm:col-span-2">
              {task && <Link href={`/tasks?edit=${task.id}`} className="inline-flex min-w-0 items-center gap-1 hover:underline"><Badge tone="accent">Next</Badge><span className="truncate">{task.title}</span></Link>}
              {habit.map((h) => <span key={h.id}>{h.title} <span className="tabular text-ink-3">{h.logged.length}/{h.target} this week</span></span>)}
            </p>
          )}
          {!task && habit.length === 0 && below.length === 0 && <Link href={`/goals/goals/${goal.id}?tab=tasks`} className="inline-flex items-center text-ui text-ink-3 hover:text-ink sm:col-span-2">No next step yet. Add one<ChevronRight aria-hidden className="size-3.5" /></Link>}
        </div>
        {below.length > 0 && <ul className="ml-1.5 border-l border-line-strong pl-4">{below.map((c) => branch(c, depth + 1, next))}</ul>}
      </li>
    );
  };

  return (
    <>
      <PageHeader title="Goals" description="From long-term ambitions to what you do today." actions={<Button asChild variant="primary"><Link href={newRecordHref("goals")}><Plus />New goal</Link></Button>} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        {roots.length === 0 ? <EmptyState icon={Flag} title="No active goals" className="rounded-xl border border-dashed border-line-strong" action={<Button asChild><Link href={newRecordHref("goals")}>Set a goal</Link></Button>}>{getCollection("goals").empty}</EmptyState>
          : <div className="space-y-3">{roots.map((g) => <Card key={g.id}><ul className="px-4 py-2">{branch(g, 0, new Set())}</ul></Card>)}</div>}
        <div className="space-y-4">
          <Card>
            <CardHeader title="Habits this week" action={<Button asChild variant="ghost" size="sm"><Link href={newRecordHref("habits")}><Plus />Add</Link></Button>} />
            {habits.length ? <HabitGrid habits={habits} compact /> : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">{getCollection("habits").empty}</p>}
          </Card>
          <Card>
            <CardHeader title="Reviews" />
            <ul className="px-2 pb-2">
              {([["This week", weekly, { kind: "weekly", title: `Week of ${formatDay(weekStart, "d MMMM yyyy")}`, period_start: weekStart }], ["This month", monthly, { kind: "monthly", title: formatDay(monthStart, "MMMM yyyy"), period_start: monthStart }]] as const).map(([label, review, values]) => (
                <li key={label}><Link href={review ? `/goals/reviews/${review.id}` : newRecordHref("reviews", values)} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-hover"><CalendarCheck aria-hidden className="size-4 text-ink-3" />{label}<span className="ml-auto text-ui text-ink-3">{review ? "Open" : "Not written yet"}</span></Link></li>
              ))}
            </ul>
          </Card>
          {all.length > goals.length && <p className="text-ui text-ink-3">{plural(all.length - goals.length, "goal")} achieved, paused or dropped in <Link href="/goals/goals" className="text-info underline underline-offset-2 hover:decoration-2">all goals</Link>.</p>}
        </div>
      </div>
    </>
  );
}
