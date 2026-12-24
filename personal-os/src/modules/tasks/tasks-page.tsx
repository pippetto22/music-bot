"use client";

import { ChevronLeft, ChevronRight, CircleCheck, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { byFocus, nest, PRIORITIES, TASK_VIEWS, type Task, type TaskView, type TaskWithSubtasks } from "./logic";
import { DueDate, QuickAdd, TaskContext, TaskRow, TaskSheet, useTasks } from "./task-list";
import { Board } from "@/components/records/board";
import { useApp } from "@/components/shell/app-context";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, FilterRow, PageHeader } from "@/components/ui/display";
import { Select } from "@/components/ui/form";
import { getCollection, getField } from "@/core/registry";
import type { Option, RelationOptions } from "@/core/types";
import type { Deadline } from "@/core/deadlines";
import { dayIn, formatDay, monthGrid, monthOf, plusDays, plusMonths, relativeDay, weekOf, type DateString } from "@/lib/dates";
import { cn } from "@/lib/utils";


const options = (name: string): Option[] => { const f = getField(getCollection("tasks"), name); return f?.type === "select" ? f.options : []; };

interface Props { view: TaskView; date: DateString; open: Task[]; completed: Task[]; deadlines: Deadline[]; relations: RelationOptions }

export function TasksPage({ view, date, open, completed, deadlines, relations }: Props) {
  const { today, timeZone, weekStartsOn } = useApp();
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const actions = useTasks([...open, ...completed]);
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [project, setProject] = useState("");
  const [sort, setSort] = useState("focus");
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState<{ due_date?: string } | null>(null);

  const nested = nest(actions.tasks);
  const editId = openId ?? params.get("edit");
  const selected = editId ? (nested.find((t) => t.id === editId) ?? nested.flatMap((t) => t.subtasks).find((t) => t.id === editId)) : undefined;
  const close = () => {
    setOpenId(null); setCreating(null);
    if (params.has("edit") || params.has("new")) { const next = new URLSearchParams(params); next.delete("edit"); next.delete("new"); router.replace(next.size ? `${path}?${next}` : path, { scroll: false }); }
  };
  const href = (v: TaskView, d?: DateString) => `/tasks?view=${v}${d && d !== today ? `&date=${d}` : ""}`;

  const order = (a: Task, b: Task) =>
    sort === "due" ? (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999")
      : sort === "priority" ? PRIORITIES.indexOf(a.priority as "low") - PRIORITIES.indexOf(b.priority as "low")
      : sort === "newest" ? b.created_at.localeCompare(a.created_at)
      : byFocus(today)(a, b);
  const filtered = nested.filter((t) => (!category || t.category === category) && (!priority || t.priority === priority) && (!project || t.project_id === project)).toSorted(order);
  const active = filtered.filter((t) => t.status !== "done");
  const done = filtered.filter((t) => t.status === "done").toSorted((a, b) => (b.completed_at ?? "").localeCompare(a.completed_at ?? ""));
  const isFiltered = Boolean(category || priority || project);

  const show = (t: Task) => setOpenId(t.id);
  const rows = (tasks: TaskWithSubtasks[]) => <ul className="divide-y overflow-hidden rounded-xl border bg-surface">{tasks.map((t) => <TaskRow key={t.id} task={t} actions={actions} relations={relations} onOpen={show} />)}</ul>;
  const group = (title: string, tasks: TaskWithSubtasks[], tone?: string) => tasks.length > 0 && (
    <section key={title}><h2 className={cn("mb-2 text-ui font-medium text-ink-2", tone)}>{title} <span className="tabular text-ink-3">{tasks.length}</span></h2>{rows(tasks)}</section>
  );
  const nothing = (title: string, text: string) => <EmptyState icon={CircleCheck} title={isFiltered ? "Nothing matches these filters" : title} className="rounded-xl border border-dashed border-line-strong">{isFiltered ? "Change or clear a filter to see more." : text}</EmptyState>;

  const step = (n: number) => (view === "month" ? plusMonths(monthOf(date).start, n) : plusDays(date, 7 * n));
  const calendarTitle = view === "month" ? formatDay(date, "MMMM yyyy") : (() => { const w = weekOf(date, weekStartsOn); return `${formatDay(w[0]!, "d MMM")} – ${formatDay(w[6]!, "d MMM yyyy")}`; })();

  return (
    <>
      <PageHeader title="Tasks" actions={<Button variant="primary" onClick={() => setCreating({})}><Plus />New task</Button>} />
      <nav aria-label="Task views" className="-mx-4 mb-4 flex gap-1 overflow-x-auto border-b px-4 md:mx-0 md:px-0">
        {TASK_VIEWS.map(([id, name]) => (
          <Link key={id} href={href(id)} aria-current={view === id ? "page" : undefined} className={cn("-mb-px border-b-2 border-transparent px-2.5 py-2 text-ui font-medium text-ink-3 hover:text-ink", view === id && "border-ink text-ink")}>{name}</Link>
        ))}
      </nav>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <FilterRow>
        <Select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)} className="w-auto">
          <option value="">Category: all</option>{options("category").map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
        <Select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)} className="w-auto">
          <option value="">Priority: all</option>{options("priority").map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
        {(relations.projects?.length ?? 0) > 0 && (
          <Select aria-label="Filter by project" value={project} onChange={(e) => setProject(e.target.value)} className="w-auto max-w-44">
            <option value="">Project: all</option>{relations.projects!.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
          </Select>
        )}
        {(view === "all" || view === "board" || view === "today") && (
          <Select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className="ml-auto w-auto max-md:ml-0">
            <option value="focus">Sort: what matters now</option><option value="due">Sort: deadline</option><option value="priority">Sort: priority</option><option value="newest">Sort: newest</option>
          </Select>
        )}
        </FilterRow>
        {(view === "week" || view === "month") && (
          <div className="ml-auto flex items-center gap-1 max-md:ml-0 max-md:w-full">
            <h2 className="mr-2 font-medium max-md:mr-auto">{calendarTitle}</h2>
            <Button asChild size="sm"><Link href={href(view)}>Today</Link></Button>
            <Button asChild variant="ghost" size="icon-sm"><Link href={href(view, step(-1))} aria-label={`Previous ${view}`}><ChevronLeft /></Link></Button>
            <Button asChild variant="ghost" size="icon-sm"><Link href={href(view, step(1))} aria-label={`Next ${view}`}><ChevronRight /></Link></Button>
          </div>
        )}
      </div>

      {view === "today" && (() => {
        const pinned = active.filter((t) => t.focus_on === today);
        const rest = active.filter((t) => t.focus_on !== today);
        const late = rest.filter((t) => t.due_date && t.due_date < today), due = rest.filter((t) => t.due_date === today);
        const doneToday = done.filter((t) => t.completed_at && dayIn(timeZone, new Date(t.completed_at)) === today);
        return (
          <div className="space-y-5">
            <QuickAdd actions={actions} defaults={{ due_date: today, ...(category && { category }) }} placeholder="Add a task for today" />
            {group("Priorities", pinned, "text-accent")}{group("Late", late, "text-danger")}{group("Due today", due)}
            {pinned.length + late.length + due.length === 0 && nothing("Nothing due today", "Pin a task from All to make it a priority, or use the time for a long-term goal.")}
            {group("Done today", doneToday)}
          </div>
        );
      })()}

      {view === "all" && (
        <div className="space-y-5">
          <QuickAdd actions={actions} defaults={category ? { category } : undefined} placeholder="Add a task: “Finish essay friday !high #university”" />
          {active.length === 0 ? nothing("All clear", "Add the next thing you need to do.") : sort !== "focus" ? rows(active) : (
            <>
              {group("Late", active.filter((t) => t.due_date && t.due_date < today), "text-danger")}
              {group("Today", active.filter((t) => t.due_date === today || (t.focus_on === today && !(t.due_date && t.due_date < today))))}
              {group("Next 7 days", active.filter((t) => t.due_date && t.due_date > today && t.due_date <= plusDays(today, 7) && t.focus_on !== today))}
              {group("Later", active.filter((t) => t.due_date && t.due_date > plusDays(today, 7) && t.focus_on !== today))}
              {group("No deadline", active.filter((t) => !t.due_date && t.focus_on !== today))}
            </>
          )}
        </div>
      )}

      {view === "completed" && (done.length === 0 ? nothing("Nothing completed yet", "Finished tasks are kept here as your history.") : (
        <div className="space-y-5">{[...Map.groupBy(done, (t) => dayIn(timeZone, new Date(t.completed_at!)))].map(([day, tasks]) => group(relativeDay(day, today), tasks))}</div>
      ))}

      {view === "board" && (
        <Board columns={options("status")} items={[...active, ...done.slice(0, 20)]} columnOf={(t) => t.status} titleOf={(t) => t.title} onMove={actions.setStatus}>
          {(t) => (
            <>
              <button type="button" onClick={() => show(t)} className={cn("text-left break-words hover:underline", t.status === "done" && "text-ink-3 line-through")}>{t.title}</button>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-ui text-ink-3 empty:hidden">
                {(t.priority === "urgent" || t.priority === "high") && <Badge tone={t.priority === "urgent" ? "danger" : "accent"}>{t.priority === "urgent" ? "Urgent" : "High"}</Badge>}
                <DueDate task={t} /><TaskContext task={t} relations={relations} />
              </div>
            </>
          )}
        </Board>
      )}

      {(view === "week" || view === "month") && (
        <Calendar days={view === "week" ? weekOf(date, weekStartsOn) : monthGrid(date, weekStartsOn)} month={view === "month" ? date.slice(0, 7) : null} tasks={[...active, ...done]} deadlines={isFiltered ? [] : deadlines} onOpen={show} onAdd={(due_date) => setCreating({ due_date })} />
      )}

      <TaskSheet task={selected ? { subtasks: [], ...selected } : null} creating={Boolean(creating) || params.get("new") === "1"} onClose={close} actions={actions} relations={relations}
        defaults={{ ...(category && { category }), ...(priority && { priority }), ...(project && { project_id: project }), ...creating }} />
    </>
  );
}

function Calendar({ days, month, tasks, deadlines, onOpen, onAdd }: { days: DateString[]; month: string | null; tasks: Task[]; deadlines: Deadline[]; onOpen: (t: Task) => void; onAdd: (day: DateString) => void }) {
  const { today } = useApp();
  const byDay = Map.groupBy(tasks.filter((t) => t.due_date), (t) => t.due_date!);
  const otherByDay = Map.groupBy(deadlines, (d) => d.date);
  const limit = month ? 3 : 50;
  return (
    <>
      <ol className="grid grid-cols-1 overflow-hidden rounded-xl border bg-line md:grid-cols-7 md:gap-px">
        {days.map((day) => {
          const list = byDay.get(day) ?? [], other = otherByDay.get(day) ?? [];
          const outside = month !== null && !day.startsWith(month);
          const hidden = Math.max(0, list.length + other.length - limit);
          return (
            <li key={day} className={cn("group min-w-0 bg-surface p-2 max-md:border-b", month ? "md:min-h-26" : "md:min-h-72", outside && "bg-canvas max-md:hidden", month && list.length + other.length === 0 && day !== today && "max-md:hidden")}>
              <div className="mb-1 flex items-center justify-between">
                <span className={cn("tabular text-ui text-ink-3", day === today && "font-semibold text-accent")}><span className={cn(month && "md:sr-only")}>{formatDay(day, "EEE")} </span>{formatDay(day, "d")}<span className="sr-only"> {formatDay(day, "MMMM")}{day === today && ", today"}</span></span>
                <button type="button" onClick={() => onAdd(day)} aria-label={`Add a task on ${formatDay(day, "d MMMM")}`} className="relative rounded text-ink-3 before:absolute before:-inset-2 hover:text-ink pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100"><Plus className="size-4" /></button>
              </div>
              <ul className="space-y-1">
                {other.slice(0, limit).map((d) => <li key={d.id}><Link href={d.href} title={`${d.label}: ${d.title}`} className="block truncate rounded bg-info-soft px-1.5 py-0.5 text-2xs font-medium text-info underline underline-offset-2 hover:decoration-2 max-md:text-ui">{d.title}</Link></li>)}
                {list.slice(0, Math.max(0, limit - other.length)).map((t) => (
                  <li key={t.id}><button type="button" onClick={() => onOpen(t)} title={t.title} className={cn("block w-full truncate rounded bg-hover px-1.5 py-0.5 text-left text-2xs font-medium hover:underline max-md:text-ui", t.status === "done" ? "text-ink-3 line-through" : day < today ? "text-danger" : "text-ink")}>{t.title}</button></li>
                ))}
                {hidden > 0 && <li><Link href={`/tasks?view=week&date=${day}`} className="px-1.5 text-2xs text-ink-3 hover:text-ink">{hidden} more</Link></li>}
              </ul>
            </li>
          );
        })}
      </ol>
      {deadlines.length > 0 && <p className="mt-2 text-ui text-ink-3">Blue items are deadlines from your other modules.</p>}
    </>
  );
}
