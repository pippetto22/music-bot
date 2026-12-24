import "server-only";
import type { Task } from "./logic";
import { LIST_LIMIT } from "@/core/data";
import { createClient } from "@/lib/supabase/server";

function check<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(`Could not load tasks: ${error.message}`);
  return data as T;
}

/** Everything still open, plus all subtasks of open tasks so their progress is complete. */
export async function openTasks(): Promise<Task[]> {
  const supabase = await createClient();
  const [open, doneSubtasks] = await Promise.all([
    supabase.from("tasks").select("*").neq("status", "done").order("created_at").limit(LIST_LIMIT).then(check),
    supabase.from("tasks").select("*, parent:tasks!tasks_parent_id_fkey!inner(status)").eq("status", "done").neq("parent.status", "done").limit(LIST_LIMIT).then(check),
  ]);
  return [...open, ...doneSubtasks.map(({ parent: _, ...task }) => task as Task)];
}

/** Completed top-level tasks, newest first. */
export async function completedTasks({ since, limit = 200 }: { since?: string; limit?: number } = {}): Promise<Task[]> {
  const supabase = await createClient();
  let query = supabase.from("tasks").select("*").eq("status", "done").is("parent_id", null);
  if (since) query = query.gte("completed_at", since);
  return query.order("completed_at", { ascending: false }).limit(limit).then(check);
}

/** All tasks linked to one record, for example a project. */
export async function tasksOf(via: string, id: string): Promise<Task[]> {
  const supabase = await createClient();
  const tasks = await supabase.from("tasks").select("*").eq(via as "project_id", id).is("parent_id", null).order("created_at").limit(LIST_LIMIT).then(check);
  if (tasks.length === 0) return [];
  // Subtasks do not repeat the link, so they are found through their parents.
  const subtasks = await supabase.from("tasks").select("*, parent:tasks!tasks_parent_id_fkey!inner(id)").eq(`parent.${via}` as "parent.id", id).limit(LIST_LIMIT).then(check);
  return [...tasks, ...subtasks.map(({ parent: _, ...task }) => task as Task)];
}
