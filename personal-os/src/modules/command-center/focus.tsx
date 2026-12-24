"use client";

import { Check, Pin, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/components/shell/app-context";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/display";
import type { RelationOptions } from "@/core/types";
import { dayIn } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { byFocus, focusReasons, nest, type Task } from "@/modules/tasks/logic";
import { QuickAdd, TaskContext, TaskRow, TaskSheet, useTasks } from "@/modules/tasks/task-list";

/** Answers one question: what should I focus on right now? */
export function Focus({ tasks: initial, relations }: { tasks: Task[]; relations: RelationOptions }) {
  const { today, timeZone } = useApp();
  const actions = useTasks(initial);
  const [openId, setOpenId] = useState<string | null>(null);
  const nested = nest(actions.tasks);
  const open = nested.filter((t) => t.status !== "done").toSorted(byFocus(today));
  const isToday = (t: Task) => t.focus_on === today || (t.due_date !== null && t.due_date <= today);
  const now = open.find((t) => t.status !== "waiting");
  const rest = open.filter((t) => t !== now && isToday(t));
  const done = nested.filter((t) => t.completed_at && dayIn(timeZone, new Date(t.completed_at)) === today).length;
  const planned = open.filter(isToday).length + done;

  return (
    <>
      <section aria-labelledby="focus" className="rounded-xl border border-line-strong bg-surface p-5">
        <h2 id="focus" className="text-ui font-medium text-accent">Focus now</h2>
        {now ? (
          <>
            <button type="button" onClick={() => setOpenId(now.id)} className="mt-1 block text-left text-lg leading-snug font-semibold tracking-tight text-balance break-words hover:underline hover:underline-offset-4">{now.title}</button>
            <p className="mt-1 flex flex-wrap gap-x-2 text-ink-3">{focusReasons(now, today).join(" · ") || "The next open task"}<TaskContext task={now} relations={relations} /></p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => actions.setStatus(now, "done")}><Check />Mark done</Button>
              {now.status === "todo" && <Button onClick={() => actions.setStatus(now, "in_progress")}><Play />Start</Button>}
              {now.focus_on !== today && <Button variant="ghost" onClick={() => actions.setFocus(now, true)}><Pin />Pin for today</Button>}
            </div>
          </>
        ) : (
          <><p className="mt-1 text-lg font-semibold tracking-tight">{done > 0 ? "Everything is done" : "Nothing on your list"}</p><p className="mt-1 text-ink-3">{done > 0 ? "Rest, or take a step towards a long-term goal." : "Add the most important thing you could do today."}</p></>
        )}
      </section>
      <Card>
        <CardHeader title="Today" meta={planned > 0 ? `${done} of ${planned} done` : undefined} action={<Button asChild variant="ghost" size="sm"><Link href="/tasks?view=all">All tasks</Link></Button>} />
        {rest.length > 0 && <ul className="mt-1 divide-y border-t">{rest.slice(0, 8).map((t) => <TaskRow key={t.id} task={t} actions={actions} relations={relations} onOpen={(x) => setOpenId(x.id)} />)}</ul>}
        {rest.length > 8 && <Link href="/tasks" className="block border-t px-4 py-2 text-ui text-ink-3 hover:text-ink">{rest.length - 8} more</Link>}
        <div className={cn("p-3", rest.length > 0 && "border-t")}><QuickAdd actions={actions} defaults={{ due_date: today }} placeholder="Add a task for today" /></div>
      </Card>
      <TaskSheet task={nested.find((t) => t.id === openId) ?? null} onClose={() => setOpenId(null)} actions={actions} relations={relations} />
    </>
  );
}
