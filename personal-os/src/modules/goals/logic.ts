import type { Database } from "@/lib/supabase/database.types";

export type Goal = Database["public"]["Tables"]["goals"]["Row"];
export interface GoalStats { milestones_total: number; milestones_done: number }

/**
 * Progress from 0 to 1, or null when nothing measurable exists yet. In order of preference:
 * the goal's own number, its milestones, the average of the goals that serve it.
 */
export function goalProgress(goal: Goal, stats: Map<string, GoalStats>, children: Map<string, Goal[]>, seen: ReadonlySet<string> = new Set()): number | null {
  if (goal.status === "achieved") return 1;
  if (goal.metric_target !== null && goal.metric_target !== goal.metric_start) {
    const current = goal.metric_current ?? goal.metric_start;
    // Works downwards too: from 80 kg to 72 kg.
    return clamp((current - goal.metric_start) / (goal.metric_target - goal.metric_start));
  }
  const own = stats.get(goal.id);
  if (own && own.milestones_total > 0) return own.milestones_done / own.milestones_total;
  if (seen.has(goal.id)) return null;
  const next = new Set(seen).add(goal.id);
  const parts = (children.get(goal.id) ?? []).filter((c) => c.status !== "dropped").map((c) => goalProgress(c, stats, children, next));
  // One finished part next to an unmeasured one is not 100%: unmeasured counts as not started.
  return parts.some((p) => p !== null) ? parts.reduce<number>((sum, p) => sum + (p ?? 0), 0) / parts.length : null;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export const childrenByParent = (goals: Goal[]): Map<string, Goal[]> => Map.groupBy(goals.filter((g) => g.parent_id), (g) => g.parent_id!);
