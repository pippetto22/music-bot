import { daysBetween, plusDays, relativeDay, type DateString } from "@/lib/dates";
import type { Database } from "@/lib/supabase/database.types";

export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type TaskWithSubtasks = Task & { subtasks: Task[] };

export const TASK_VIEWS = [["today", "Today"], ["week", "Week"], ["month", "Month"], ["board", "Board"], ["all", "All"], ["completed", "Completed"]] as const;
export type TaskView = (typeof TASK_VIEWS)[number][0];
export const isTaskView = (v: unknown): v is TaskView => TASK_VIEWS.some(([id]) => id === v);

export const PRIORITIES = ["urgent", "high", "normal", "low"] as const;

/**
 * Decides what to work on now. The rules are few and visible, so the answer can be trusted
 * and argued with: pinned for today, then late or due, then priority, then what is started.
 */
export function focusScore(task: Task, today: DateString): number {
  if (task.status === "done") return -Infinity;
  let score = { urgent: 40, high: 25, normal: 10, low: 0 }[task.priority] ?? 0;
  if (task.due_date) {
    const days = daysBetween(today, task.due_date);
    if (days < 0) score += 50 + Math.min(-days, 10);
    else if (days === 0) score += 45;
    else if (days <= 7) score += 24 - days * 3;
  }
  if (task.focus_on === today) score += 100;
  if (task.status === "in_progress") score += 8;
  // Nothing you can do about it right now.
  if (task.status === "waiting") score -= 60;
  return score;
}

export const byFocus = (today: DateString) => (a: Task, b: Task) =>
  focusScore(b, today) - focusScore(a, today) || (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || a.created_at.localeCompare(b.created_at);

/** The reasons behind the ranking, in words. */
export function focusReasons(task: Task, today: DateString): string[] {
  const reasons: string[] = [];
  if (task.focus_on === today) reasons.push("Pinned for today");
  if (task.due_date) {
    const days = daysBetween(today, task.due_date);
    if (days < 0) reasons.push(days === -1 ? "1 day late" : `${-days} days late`);
    else if (days <= 7) reasons.push(`Due ${days <= 1 ? relativeDay(task.due_date, today).toLowerCase() : relativeDay(task.due_date, today)}`);
  }
  if (task.priority === "urgent" || task.priority === "high") reasons.push(`${task.priority === "urgent" ? "Urgent" : "High"} priority`);
  if (task.status === "in_progress") reasons.push("Already started");
  return reasons;
}

/** Puts subtasks inside their parents. */
export function nest(tasks: Task[]): TaskWithSubtasks[] {
  const children = Map.groupBy(tasks.filter((t) => t.parent_id), (t) => t.parent_id!);
  return tasks.filter((t) => !t.parent_id).map((t) => ({ ...t, subtasks: (children.get(t.id) ?? []).toSorted((a, b) => a.created_at.localeCompare(b.created_at)) }));
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const CATEGORIES = ["university", "school", "business", "personal", "learning", "projects", "administration"];
const RECURRENCES: Record<string, string> = {
  "every day": "daily", daily: "daily", "every weekday": "weekdays", "every week": "weekly", weekly: "weekly",
  "every 2 weeks": "biweekly", "every month": "monthly", monthly: "monthly", "every year": "yearly", yearly: "yearly",
};

export interface QuickTask {
  title: string;
  due_date?: DateString;
  priority?: string;
  category?: string;
  recurrence?: string;
}

/**
 * Reads "Finish essay friday !high #university" into a task.
 * Markers are only recognised as whole words, and dates only at the end of the text, so
 * "Prepare Monday meeting" keeps its title.
 */
export function parseQuickTask(input: string, today: DateString): QuickTask {
  const out: QuickTask = { title: "" };
  let text = ` ${input.trim().replace(/\s+/g, " ")} `;

  text = text.replace(/ !(urgent|high|normal|low)(?= )/i, (_, p: string) => ((out.priority = p.toLowerCase()), ""));
  text = text.replace(/ #([a-z]+)(?= )/i, (whole, name: string) => {
    const match = CATEGORIES.find((c) => name.length >= 3 && c.startsWith(name.toLowerCase()));
    if (!match) return whole;
    out.category = match;
    return "";
  });

  const phrases = Object.keys(RECURRENCES).toSorted((a, b) => b.length - a.length).join("|");
  text = text.replace(new RegExp(` (${phrases}) $`, "i"), (_, r: string) => ((out.recurrence = RECURRENCES[r.toLowerCase()]), " "));

  const end = / (?:by |on |due )?(today|tomorrow|next week|in \d{1,3} days?|(?:next )?(?:mon|tues|wednes|thurs|fri|satur|sun)day|\d{4}-\d{2}-\d{2}) $/i;
  text = text.replace(end, (whole, raw: string) => {
    const due = resolveDate(raw.toLowerCase(), today);
    if (!due) return whole;
    out.due_date = due;
    return " ";
  });

  out.title = text.trim();
  // Never lose what was typed: if everything was a marker, it was the title.
  if (!out.title) return { title: input.trim() };
  if (out.recurrence && !out.due_date) out.due_date = today;
  return out;
}

function resolveDate(raw: string, today: DateString): DateString | undefined {
  if (raw === "today") return today;
  if (raw === "tomorrow") return plusDays(today, 1);
  if (raw === "next week") return plusDays(today, 7);
  const inDays = /^in (\d+)/.exec(raw);
  if (inDays) return plusDays(today, Number(inDays[1]));
  const weekday = WEEKDAYS.indexOf(raw.replace("next ", ""));
  if (weekday >= 0) {
    const current = new Date(`${today}T00:00:00Z`).getUTCDay();
    return plusDays(today, ((weekday - current + 7) % 7 || 7) + (raw.startsWith("next ") && weekday > current ? 7 : 0));
  }
  const parsed = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === raw ? raw : undefined;
}
