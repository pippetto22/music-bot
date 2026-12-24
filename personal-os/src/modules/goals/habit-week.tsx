"use client";

import { Check } from "lucide-react";
import { startTransition, useOptimistic } from "react";
import { toast } from "sonner";
import type { HabitWeek } from "./data";
import { useApp } from "@/components/shell/app-context";
import { setHabitLog } from "@/core/actions";
import { formatDay, weekOf } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** This week's habits as a grid of days. Future days cannot be ticked. */
export function HabitGrid({ habits: initial, compact }: { habits: HabitWeek[]; compact?: boolean }) {
  const { today, weekStartsOn } = useApp();
  const week = weekOf(today, weekStartsOn);
  const [habits, apply] = useOptimistic(initial, (current: HabitWeek[], c: { id: string; day: string; done: boolean }) =>
    current.map((h) => (h.id === c.id ? { ...h, logged: c.done ? [...h.logged, c.day] : h.logged.filter((d) => d !== c.day) } : h)));
  const toggle = (id: string, day: string, done: boolean) => startTransition(async () => {
    apply({ id, day, done });
    try {
      const result = await setHabitLog(id, day, done);
      if (!result.ok) toast.error(result.error);
    } catch {
      toast.error("No connection. Your change was not saved.");
    }
  });
  return (
    <ul className="divide-y">
      {habits.map((h) => (
        <li key={h.id} className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-2.5", !compact && "sm:flex-nowrap")}>
          <span className="min-w-0 flex-1 truncate">{h.title}</span>
          <span className={cn("tabular text-ui text-ink-3", h.logged.length >= h.target && "text-success")}>{h.logged.length} of {h.target}</span>
          <span className={cn("flex gap-1", compact ? "w-full" : "max-sm:w-full")}>
            {week.map((day) => {
              const done = h.logged.includes(day);
              return (
                <button key={day} type="button" disabled={day > today} aria-pressed={done} aria-label={`${h.title}, ${formatDay(day, "EEEE d MMMM")}`} onClick={() => toggle(h.id, day, !done)}
                  className={cn("grid h-7 min-w-7 flex-1 place-items-center rounded-md border text-2xs font-medium text-ink-3 transition-colors hover:border-ink-3 disabled:cursor-default disabled:opacity-40 disabled:hover:border-line max-md:h-10", !compact && "sm:w-8 sm:flex-none", day === today && "border-ink-3 text-ink", done && "border-success bg-success text-canvas")}>
                  {done ? <Check className="size-3.5" strokeWidth={3} /> : formatDay(day, "EEEEE")}
                </button>
              );
            })}
          </span>
        </li>
      ))}
    </ul>
  );
}
