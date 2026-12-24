import "server-only";
import { getCollection } from "./registry";
import type { CollectionDef, RecordRow, RelationOptions, TableName } from "./types";
import { createClient } from "@/lib/supabase/server";

export const LIST_LIMIT = 1000;

/**
 * Tables are chosen at runtime here, which the generated types cannot follow. This is the only
 * place that steps outside them; names always come from the registry, never from user input.
 */
async function table(id: TableName) {
  const supabase = await createClient();
  return supabase.from(id as "tasks");
}

/** Long documents are left out of lists when the record has its own page to show them. */
function listColumns(c: CollectionDef): string {
  const names = c.fields.filter((x) => !(c.detail && x.type === "markdown")).map((x) => x.name);
  return ["id", "created_at", "updated_at", ...names].join(", ");
}

const fail = (c: CollectionDef, message: string): never => {
  throw new Error(`Could not load ${c.label.many.toLowerCase()}: ${message}`);
};

export async function listRecords(id: TableName, where?: { field: string; value: string }): Promise<RecordRow[]> {
  const c = getCollection(id);
  let query = (await table(id)).select(listColumns(c));
  if (where) query = query.eq(where.field as "id", where.value);
  const { data, error } = await query
    .order(c.sort.field as "id", { ascending: c.sort.ascending, nullsFirst: false })
    .order("created_at", { ascending: c.sort.ascending })
    .limit(LIST_LIMIT);
  if (error) fail(c, error.message);
  return data as unknown as RecordRow[];
}

export async function getRecord(id: TableName, recordId: string): Promise<RecordRow | null> {
  const { data, error } = await (await table(id)).select("*").eq("id", recordId).maybeSingle();
  if (error) fail(getCollection(id), error.message);
  return data as unknown as RecordRow | null;
}

export async function countRecords(id: TableName): Promise<number> {
  const { count, error } = await (await table(id)).select("id", { count: "exact", head: true });
  if (error) fail(getCollection(id), error.message);
  return count ?? 0;
}

/** Names for every relation the given collections use: feeds pickers and turns ids into titles. */
export async function relationOptions(ids: TableName[]): Promise<RelationOptions> {
  const targets = new Set(ids.flatMap((id) => getCollection(id).fields.flatMap((x) => (x.type === "relation" ? [x.to] : []))));
  const entries = await Promise.all(
    [...targets].map(async (to) => {
      const c = getCollection(to);
      const { data, error } = await (await table(to)).select(`id, title:${c.titleField}`).order(c.titleField as "title").limit(LIST_LIMIT);
      if (error) fail(c, error.message);
      return [to, data as unknown as { id: string; title: string }[]] as const;
    }),
  );
  return Object.fromEntries(entries);
}
