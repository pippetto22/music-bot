import type { Metadata } from "next";
import { relationOptions } from "@/core/data";
import { getDeadlines } from "@/core/deadlines";
import { isDateString, monthGrid, weekOf } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { completedTasks, openTasks } from "@/modules/tasks/data";
import { isTaskView } from "@/modules/tasks/logic";
import { TasksPage } from "@/modules/tasks/tasks-page";

export const metadata: Metadata = { title: "Tasks" };

export default async function Page({ searchParams }: PageProps<"/tasks">) {
  const { today, weekStartsOn } = await requireUser();
  const params = await searchParams;
  // A link to one task must find it, whatever its state.
  const view = isTaskView(params.view) ? params.view : params.edit ? "all" : "today";
  const date = typeof params.date === "string" && isDateString(params.date) ? params.date : today;
  const days = view === "month" ? monthGrid(date, weekStartsOn) : view === "week" ? weekOf(date, weekStartsOn) : null;
  const [open, completed, relations, deadlines] = await Promise.all([
    openTasks(), completedTasks({ limit: 300 }), relationOptions(["tasks"]), days ? getDeadlines(days[0]!, days.at(-1)!) : [],
  ]);
  return <TasksPage view={view} date={date} open={open} completed={completed} deadlines={deadlines} relations={relations} />;
}
