"use server";

import { allCollections, recordHref } from "./registry";
import type { TableName } from "./types";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export interface SearchHit { collection: TableName; id: string; title: string; href: string }

/** Finds records by title across every searchable collection, and notes by their full text. */
export async function searchEverything(query: string): Promise<SearchHit[]> {
  await requireUser();
  const q = String(query).trim().slice(0, 100);
  if (q.length < 2) return [];
  // The user's own % and _ are text, not wildcards.
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const supabase = await createClient();
  const groups = await Promise.all(
    allCollections.filter((c) => c.searchable).map(async (c) => {
      const column = c.id === "notes" ? "search_text" : c.titleField;
      const { data, error } = await supabase.from(c.id as "tasks").select(`id, title:${c.titleField}`)
        .ilike(column as "title", c.id === "notes" ? pattern.toLowerCase() : pattern).order("updated_at", { ascending: false }).limit(6);
      if (error) throw new Error(`Search failed in ${c.id}: ${error.message}`);
      return (data as unknown as { id: string; title: string }[]).map((r) => ({ collection: c.id, id: r.id, title: r.title, href: recordHref(c.id, r) }));
    }),
  );
  const rank = (hit: SearchHit) => (hit.title.toLowerCase().startsWith(q.toLowerCase()) ? 0 : hit.title.toLowerCase().includes(q.toLowerCase()) ? 1 : 2);
  return groups.flat().toSorted((a, b) => rank(a) - rank(b)).slice(0, 20);
}
