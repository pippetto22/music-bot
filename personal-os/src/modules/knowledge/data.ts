import "server-only";
import { linkedTitles } from "./logic";
import { createClient } from "@/lib/supabase/server";

const LIST = "id, title, kind, tags, excerpt, is_favorite, updated_at";
const escape = (s: string) => s.replace(/[\\%_]/g, "\\$&");

export interface NoteQuery { q?: string; kind?: string; tag?: string; favorites?: boolean; limit: number }

export async function findNotes({ q, kind, tag, favorites, limit }: NoteQuery) {
  const supabase = await createClient();
  let query = supabase.from("notes").select(LIST, { count: "exact" });
  // Every word has to appear, in any order.
  for (const word of (q ?? "").toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8)) query = query.like("search_text", `%${escape(word)}%`);
  if (kind) query = query.eq("kind", kind);
  if (tag) query = query.contains("tags", [tag]);
  if (favorites) query = query.eq("is_favorite", true);
  const { data, error, count } = await query.order("updated_at", { ascending: false }).limit(limit);
  if (error) throw new Error(`Could not search your notes: ${error.message}`);
  return { notes: data, total: count ?? data.length };
}

export type NoteSummary = Awaited<ReturnType<typeof findNotes>>["notes"][number];

/** Tags in use, most used first. */
export async function noteTags(): Promise<string[]> {
  const { data, error } = await (await createClient()).from("notes").select("tags").not("tags", "eq", "{}").limit(1000);
  if (error) throw new Error(`Could not load tags: ${error.message}`);
  const counts = new Map<string, number>();
  for (const tag of data.flatMap((n) => n.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag]) => tag);
}

/** Every title, for resolving [[links]]. The most recently edited note wins a shared title. */
export async function noteTitles(): Promise<{ id: string; title: string }[]> {
  const { data, error } = await (await createClient()).from("notes").select("id, title").order("updated_at", { ascending: false }).limit(1000);
  if (error) throw new Error(`Could not load note titles: ${error.message}`);
  return data;
}

/** Notes that link here with [[Title]]. */
export async function backlinks(id: string, title: string): Promise<{ id: string; title: string }[]> {
  const { data, error } = await (await createClient()).from("notes").select("id, title, content").like("search_text", `%${escape(`[[${title.toLowerCase()}]]`)}%`).neq("id", id).order("title").limit(100);
  if (error) throw new Error(`Could not load backlinks: ${error.message}`);
  // Mentions inside code are examples, not links.
  return data.filter((n) => linkedTitles(n.content ?? "").some((t) => t.toLowerCase() === title.toLowerCase())).map(({ id, title }) => ({ id, title }));
}
