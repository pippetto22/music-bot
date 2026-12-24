"use client";

import { CalendarDays, Hourglass, ListChecks, Pin, Plus, Repeat, X } from "lucide-react";
import Link from "next/link";
import { startTransition, useOptimistic, useState } from "react";
import { toast } from "sonner";
import { byFocus, nest, parseQuickTask, type Task, type TaskWithSubtasks } from "./logic";
import { RecordSheet } from "@/components/records/record-sheet";
import { useApp } from "@/components/shell/app-context";
import { Badge } from "@/components/ui/display";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/form";
import { addSubtask, deleteRecord, saveRecord, setTaskFocus, type ActionResult } from "@/core/actions";
import { getCollection, getField, recordHref } from "@/core/registry";
import type { FieldValue, RecordRow, RelationOptions } from "@/core/types";
import { daysBetween, relativeDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

type Change = { id: string; values: Partial<Task> } | { id: string; remove: true } | { add: Task };

const label = (field: string, value: string) => {
  const f = getField(getCollection("tasks"), field);
  return f?.type === "select" ? (f.options.find((o) => o.value === value)?.label ?? value) : value;
};

/** One place for everything that changes tasks, so each view behaves the same. */
export function useTasks(initial: Task[]) {
  const { today } = useApp();
  const [tasks, apply] = useOptimistic(initial, (current: Task[], change: Change) => {
    if ("add" in change) return [...current, change.add];
    if ("remove" in change) return current.filter((t) => t.id !== change.id && t.parent_id !== change.id);
    return current.map((t) => (t.id === change.id ? { ...t, ...change.values } : t));
  });
  const run = (change: Change, send: () => Promise<ActionResult>, done?: () => void, failed?: () => void) => startTransition(async () => {
    apply(change);
    try {
      const result = await send();
      if (result.ok) return done?.();
      toast.error((result.fields && Object.values(result.fields)[0]) || result.error);
    } catch {
      toast.error("No connection. Your change was not saved.");
    }
    failed?.();
  });
  const setStatus = (task: Task, status: string) => run({ id: task.id, values: { status } }, () => saveRecord("tasks", task.id, { status }), () => {
    if (status !== "done" || task.parent_id) return;
    toast.success(task.recurrence ? "Done. The next one is scheduled." : "Done", { action: { label: "Undo", onClick: () => setStatus({ ...task, status }, task.status) } });
  });
  return {
    tasks,
    setStatus,
    setFocus: (task: Task, on: boolean) => run({ id: task.id, values: { focus_on: on ? today : null } }, () => setTaskFocus(task.id, on)),
    setDue: (task: Task, due_date: string | null) => run({ id: task.id, values: { due_date } }, () => saveRecord("tasks", task.id, { due_date })),
    remove: (task: Task) => run({ id: task.id, remove: true }, () => deleteRecord("tasks", task.id)),
    addSub: (parent: Task, title: string) => run({ add: { ...parent, id: `new-${title}`, title, parent_id: parent.id, status: "todo", created_at: "9999", recurrence: null } }, () => addSubtask(parent.id, title)),
    add: (values: Record<string, FieldValue>, failed: () => void) => run(
      { add: { notes: null, focus_on: null, due_date: null, recurrence: null, parent_id: null, project_id: null, goal_id: null, completed_at: null, created_at: "9999", id: "new", ...values } as unknown as Task },
      () => saveRecord("tasks", null, values), undefined, failed),
  };
}

export type TaskActions = ReturnType<typeof useTasks>;

export function QuickAdd({ actions, defaults, placeholder = "Add a task", autoFocus }: { actions: TaskActions; defaults?: Record<string, FieldValue>; placeholder?: string; autoFocus?: boolean }) {
  const { today } = useApp();
  const [text, setText] = useState("");
  const parsed = parseQuickTask(text, today);
  const hints = [parsed.due_date && relativeDay(parsed.due_date, today), parsed.recurrence && label("recurrence", parsed.recurrence), parsed.priority && `${label("priority", parsed.priority)} priority`, parsed.category && label("category", parsed.category)].filter(Boolean);
  return (
    <form className="relative" onSubmit={(e) => {
      e.preventDefault();
      if (!text.trim()) return;
      const typed = text;
      setText("");
      // If it could not be saved, the text comes back.
      actions.add({ status: "todo", priority: "normal", category: "personal", ...defaults, ...parsed }, () => setText((t) => t || typed));
    }}>
      <Plus aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-3" />
      <Input aria-label={placeholder} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} maxLength={500} autoFocus={autoFocus} className="h-9 pr-24 pl-8" />
      {hints.length > 0 && <span aria-live="polite" className="pointer-events-none absolute top-1/2 right-2 flex -translate-y-1/2 gap-1 bg-surface pl-2">{hints.map((h) => <Badge key={String(h)} tone="accent">{h}</Badge>)}</span>}
    </form>
  );
}

export function DueDate({ task }: { task: Task }) {
  const { today } = useApp();
  if (!task.due_date) return null;
  const days = daysBetween(today, task.due_date);
  const open = task.status !== "done";
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap", open && days < 0 && "text-danger", open && days === 0 && "text-accent")}>
      <CalendarDays aria-hidden className="size-3.5" />{open && days < -1 ? `${-days} days late` : relativeDay(task.due_date, today)}
    </span>
  );
}

const CONTEXT = [["project_id", "projects"], ["application_id", "applications"], ["startup_id", "startups"], ["subject_id", "subjects"], ["goal_id", "goals"]] as const;

/** Where a task comes from, as a link. */
export function TaskContext({ task, relations }: { task: Task; relations: RelationOptions }) {
  for (const [column, collection] of CONTEXT) {
    const id = task[column];
    const title = id && relations[collection]?.find((o) => o.id === id)?.title;
    if (title) return <Link href={recordHref(collection, { id })} className="-my-0.5 max-w-72 truncate py-0.5 hover:text-ink hover:underline">{title}</Link>;
  }
  return null;
}

export function TaskRow({ task, actions, relations, onOpen, showContext = true }: { task: TaskWithSubtasks; actions: TaskActions; relations: RelationOptions; onOpen: (task: Task) => void; showContext?: boolean }) {
  const { today } = useApp();
  const done = task.status === "done";
  const pinned = task.focus_on === today;
  const subDone = task.subtasks.filter((s) => s.status === "done").length;
  const saving = task.id === "new";
  return (
    <li className={cn("group flex items-start gap-3 px-4 py-2.5 transition-colors hover:bg-hover/50", saving && "opacity-60")}>
      <Checkbox className="mt-0.5" checked={done} disabled={saving} aria-label={`${task.title}: done`} onCheckedChange={(v) => actions.setStatus(task, v === true ? "done" : "todo")} />
      <div className="min-w-0 flex-1">
        <button type="button" disabled={saving} onClick={() => onOpen(task)} className={cn("text-left break-words hover:underline hover:underline-offset-4", done && "text-ink-3 line-through")}>{task.title}</button>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-ui text-ink-3 empty:hidden">
          {!done && (task.priority === "urgent" || task.priority === "high") && <Badge tone={task.priority === "urgent" ? "danger" : "accent"}>{label("priority", task.priority)}</Badge>}
          <DueDate task={task} />
          {task.status === "in_progress" && <span className="text-info">In progress</span>}
          {task.status === "waiting" && <span className="inline-flex items-center gap-1"><Hourglass aria-hidden className="size-3.5" />Waiting</span>}
          {task.recurrence && <span className="inline-flex items-center gap-1"><Repeat aria-hidden className="size-3.5" />{label("recurrence", task.recurrence)}</span>}
          {task.subtasks.length > 0 && <span className="tabular inline-flex items-center gap-1"><ListChecks aria-hidden className="size-3.5" />{subDone}/{task.subtasks.length}</span>}
          {showContext && <TaskContext task={task} relations={relations} />}
        </div>
      </div>
      {!done && !saving && (
        <button type="button" aria-pressed={pinned} aria-label={pinned ? `Remove ${task.title} from today's priorities` : `Make ${task.title} a priority for today`} title={pinned ? "Priority for today" : "Make a priority for today"}
          onClick={() => actions.setFocus(task, !pinned)} className={cn("relative rounded p-1 text-ink-3 before:absolute before:-inset-1.5 hover:text-ink pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100", pinned && "text-accent hover:text-accent pointer-fine:opacity-100")}>
          <Pin className={cn("size-4", pinned && "fill-current")} />
        </button>
      )}
    </li>
  );
}

/** Editor for one task: the shared form, plus its subtasks. */
export function TaskSheet({ task, creating, onClose, actions, relations, defaults }: { task: TaskWithSubtasks | null; creating?: boolean; onClose: () => void; actions: TaskActions; relations: RelationOptions; defaults?: Record<string, FieldValue> }) {
  const [draft, setDraft] = useState("");
  // A subtask is a simple step: it has no schedule or links of its own.
  const hidden = task?.parent_id ? ["recurrence", "project_id", "goal_id", "startup_id", "subject_id", "application_id"] : [];
  return (
    <RecordSheet open={Boolean(task || creating)} onClose={onClose} collection="tasks" record={task as unknown as RecordRow | null} relations={relations} defaults={defaults} hidden={hidden}
      onSaved={onClose} onDelete={task ? () => actions.remove(task) : undefined}
      footer={task && !task.parent_id && (
        <section aria-label="Subtasks">
          <h3 className="mb-2 text-ui font-medium text-ink-2">Subtasks</h3>
          <ul className="space-y-2">
            {task.subtasks.map((s) => (
              <li key={s.id} className="flex items-center gap-2.5 text-ui">
                <Checkbox checked={s.status === "done"} aria-label={`${s.title}: done`} onCheckedChange={(v) => actions.setStatus(s, v === true ? "done" : "todo")} />
                <span className={cn("min-w-0 flex-1 break-words", s.status === "done" && "text-ink-3 line-through")}>{s.title}</span>
                <button type="button" aria-label={`Delete ${s.title}`} onClick={() => actions.remove(s)} className="relative rounded p-0.5 text-ink-3 before:absolute before:-inset-2 hover:text-ink"><X className="size-3.5" /></button>
              </li>
            ))}
          </ul>
          <Input aria-label="Add a subtask" placeholder="Add a subtask and press Enter" value={draft} maxLength={500} onChange={(e) => setDraft(e.target.value)} className={cn(task.subtasks.length > 0 && "mt-2.5")}
            onKeyDown={(e) => { if (e.key !== "Enter" || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (draft.trim()) { actions.addSub(task, draft.trim()); setDraft(""); } }} />
        </section>
      )}
    />
  );
}

/** Tasks of one record (a project, goal, subject…), with completed ones folded away. */
export function LinkedTasks({ tasks: initial, relations, via, id, category }: { tasks: Task[]; relations: RelationOptions; via: string; id: string; category: string }) {
  const { today } = useApp();
  const actions = useTasks(initial);
  const [openId, setOpenId] = useState<string | null>(null);
  const nested = nest(actions.tasks);
  const open = nested.filter((t) => t.status !== "done").toSorted(byFocus(today));
  const done = nested.filter((t) => t.status === "done").toSorted((a, b) => (b.completed_at ?? "").localeCompare(a.completed_at ?? ""));
  const list = (tasks: TaskWithSubtasks[]) => <ul className="divide-y">{tasks.map((t) => <TaskRow key={t.id} task={t} actions={actions} relations={relations} onOpen={(x) => setOpenId(x.id)} showContext={false} />)}</ul>;
  return (
    <div className="space-y-3">
      <QuickAdd actions={actions} defaults={{ [via]: id, category }} />
      {open.length > 0 && <div className="rounded-xl border bg-surface">{list(open)}</div>}
      {nested.length === 0 && <p className="py-4 text-center text-ui text-ink-3">No tasks yet. Add the next small step.</p>}
      {done.length > 0 && <details className="rounded-xl border bg-surface"><summary className="px-4 py-2.5 text-ui text-ink-2">{done.length} completed</summary><div className="border-t">{list(done)}</div></details>}
      <TaskSheet task={nested.find((t) => t.id === openId) ?? null} onClose={() => setOpenId(null)} actions={actions} relations={relations} />
    </div>
  );
}
