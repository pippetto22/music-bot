import "server-only";
import { childrenByParent, goalProgress, type Goal } from "./logic";
import { dayIn, plusDays, weekOf, type DateString } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

function check<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(`Could not load your goals: ${error.message}`);
  return data as T;
}

export type GoalWithProgress = Goal & { progress: number | null };

export async function goalsWithProgress(): Promise<GoalWithProgress[]> {
  const supabase = await createClient();
  const [goals, stats] = await Promise.all([
    supabase.from("goals").select("*").order("target_date", { nullsFirst: false }).order("created_at").then(check),
    supabase.from("goal_stats").select("*").then(check),
  ]);
  const byGoal = new Map(stats.map((s) => [s.goal_id!, { milestones_total: s.milestones_total ?? 0, milestones_done: s.milestones_done ?? 0 }]));
  const children = childrenByParent(goals);
  return goals.map((g) => ({ ...g, progress: goalProgress(g, byGoal, children) }));
}

export interface HabitWeek { id: string; title: string; goal_id: string | null; target: number; logged: DateString[] }

/** Active habits with the days they were done this week. */
export async function habitsThisWeek(): Promise<HabitWeek[]> {
  const { today, weekStartsOn } = await requireUser();
  const supabase = await createClient();
  const week = weekOf(today, weekStartsOn);
  const [habits, logs] = await Promise.all([
    supabase.from("habits").select("id, title, goal_id, target_per_week").eq("status", "active").order("created_at").then(check),
    supabase.from("habit_logs").select("habit_id, logged_on").gte("logged_on", week[0]!).lte("logged_on", week[6]!).then(check),
  ]);
  return habits.map((h) => ({ id: h.id, title: h.title, goal_id: h.goal_id, target: h.target_per_week, logged: logs.filter((l) => l.habit_id === h.id).map((l) => l.logged_on) }));
}

export interface PeriodStats { days: { day: DateString; tasks: number; minutes: number }[]; tasks: number; minutes: number; habitDays: number; practice: number }

/** What was actually done between two dates. Everything here comes from records, not estimates. */
export async function periodStats(from: DateString, to: DateString): Promise<PeriodStats> {
  const { timeZone } = await requireUser();
  const supabase = await createClient();
  const [tasks, study, practice, habits] = await Promise.all([
    // One day of slack on both sides, then sorted into the user's own calendar days below.
    supabase.from("tasks").select("completed_at").eq("status", "done").is("parent_id", null).gte("completed_at", plusDays(from, -1)).lt("completed_at", plusDays(to, 2)).then(check),
    supabase.from("study_sessions").select("studied_on, minutes").gte("studied_on", from).lte("studied_on", to).then(check),
    supabase.from("practice_sessions").select("practiced_on, minutes").gte("practiced_on", from).lte("practiced_on", to).then(check),
    supabase.from("habit_logs").select("id", { count: "exact", head: true }).gte("logged_on", from).lte("logged_on", to),
  ]);
  if (habits.error) throw new Error(habits.error.message);
  const completed = tasks.map((t) => dayIn(timeZone, new Date(t.completed_at!)));
  const days: PeriodStats["days"] = [];
  for (let day = from; day <= to; day = plusDays(day, 1)) {
    const minutes = study.filter((s) => s.studied_on === day).reduce((n, s) => n + s.minutes, 0) + practice.filter((s) => s.practiced_on === day).reduce((n, s) => n + (s.minutes ?? 0), 0);
    days.push({ day, tasks: completed.filter((d) => d === day).length, minutes });
  }
  return {
    days, practice: practice.length, habitDays: habits.count ?? 0,
    tasks: days.reduce((n, d) => n + d.tasks, 0), minutes: days.reduce((n, d) => n + d.minutes, 0),
  };
}

