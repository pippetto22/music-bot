import "server-only";
import { allCollections, parentRelations, recordHref } from "./registry";
import type { TableName } from "./types";
import { plusDays, type DateString } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export interface Deadline { id: string; collection: TableName; label: string; title: string; date: DateString; href: string }

/**
 * Open deadlines from every collection that declares one, in date order. Tasks are left out:
 * they have their own place next to this list.
 */
export async function getDeadlines(from: DateString, to: DateString, only?: string[]): Promise<Deadline[]> {
  const supabase = await createClient();
  const groups = await Promise.all(
    allCollections.filter((c) => c.deadline && c.id !== "tasks" && (!only || only.includes(c.id))).map(async (c) => {
      const { field, label, open } = c.deadline!;
      const parents = parentRelations(c.id).map((p) => p.via);
      const { data, error } = await supabase.from(c.id as "tasks")
        .select(["id", `title:${c.titleField}`, `date:${field}`, ...parents].join(", "))
        .gte(field as "due_date", from).lte(field as "due_date", to)
        .in(open.field as "status", open.values as string[]).limit(200);
      if (error) throw new Error(`Could not load deadlines from ${c.id}: ${error.message}`);
      return (data as unknown as ({ id: string; title: string; date: string } & Record<string, unknown>)[])
        .map((r): Deadline => ({ id: r.id, collection: c.id, label, title: r.title, date: r.date, href: recordHref(c.id, r) }));
    }),
  );
  return groups.flat().toSorted((a, b) => a.date.localeCompare(b.date));
}

/** Late items stay visible for a month, then they are history rather than a deadline. */
export const upcoming = (today: DateString, days: number, only?: string[]) => getDeadlines(plusDays(today, -30), plusDays(today, days), only);
