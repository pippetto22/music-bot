import "server-only";
import type { Task } from "./logic";
import { LIST_LIMIT } from "@/core/data";
import { createClient } from "@/lib/supabase/server";

function check<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(`Could not load tasks: ${error.message}`);
  return data as T;
}

/** Everything still open, plus the finished subtasks of open tasks so their progress is complete. */
export async function openTasks(): Promise<Task[]> {
  const supabase = await createClient();
  const [open, doneSubtasks] = await Promise.all([
    supabase.from("tasks").select("*").neq("status", "done").order("created_at").limit(LIST_LIMIT).then(check),
    supabase.from("subtasks").select("*").eq("status", "done").neq("parent_status", "done").limit(LIST_LIMIT).then(check),
  ]);
  // Views lose "not null" in the generated types; these rows are complete tasks.
  return [...open, ...(doneSubtasks as Task[])];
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
  const subtasks = await supabase.from("subtasks").select("*").eq(`parent_${via}` as "parent_project_id", id).limit(LIST_LIMIT).then(check);
  return [...tasks, ...(subtasks as Task[])];
}
