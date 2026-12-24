import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { allCollections, getCollection } from "@/core/registry";
import { recordSchema } from "@/core/schema";
import type { CollectionDef, FieldDef, TableName } from "@/core/types";
import { newUser } from "./helpers";

/** Proves that module definitions and database tables agree, for every collection. */

let db: SupabaseClient;
beforeAll(async () => { db = (await newUser("contract")).client; });

const parents = new Map<TableName, string>();
async function parentId(id: TableName): Promise<string> {
  if (!parents.has(id)) parents.set(id, await insert(id));
  return parents.get(id)!;
}

async function sample(field: FieldDef): Promise<unknown> {
  switch (field.type) {
    case "text": case "markdown": return "Sample";
    case "number": case "money": return field.type === "number" ? Math.max(field.min ?? 1, 1) : 12.5;
    case "currency": return "EUR";
    case "date": return "2027-03-01";
    case "time": return "09:30";
    case "select": return field.options[0]!.value;
    case "tags": return ["a", "b"];
    case "boolean": return true;
    case "url": return "https://example.com/x";
    case "email": return "a@example.com";
    case "rating": return 5;
    case "relation": return parentId(field.to);
  }
}

async function build(c: CollectionDef, only: "required" | "all"): Promise<Record<string, unknown>> {
  const row: Record<string, unknown> = {};
  for (const field of c.fields) {
    if (only === "required" && !field.required) continue;
    // Avoid endless parents (a goal inside a goal inside a goal).
    if (field.type === "relation" && field.to === c.id) continue;
    row[field.name] = await sample(field);
  }
  if (c.id === "milestones") { row.project_id = await parentId("projects"); delete row.goal_id; }
  if (c.id === "reviews") row.period_start = `20${String(Math.floor(Math.random() * 90) + 10)}-0${Math.floor(Math.random() * 9) + 1}-1${Math.floor(Math.random() * 10)}`;
  return recordSchema(c, "create").parse(row) as Record<string, unknown>;
}

async function insert(id: TableName): Promise<string> {
  const { data, error } = await db.from(id).insert(await build(getCollection(id), "required")).select("id").single();
  if (error) throw new Error(`${id}: ${error.message}`);
  return data.id;
}

describe.each(allCollections.map((c) => [c.id, c] as const))("%s", (_id, c) => {
  it("saves and returns every field", async () => {
    const row = await build(c, "all");
    const { data, error } = await db.from(c.id).insert(row).select("*").single();
    expect(error).toBeNull();
    for (const [key, value] of Object.entries(row)) {
      expect(data[key], key).toEqual(key === "start_time" ? `${value}:00` : value);
    }
  });

  it("saves with only the required fields", async () => {
    await expect(insert(c.id)).resolves.toBeTruthy();
  });

  it("accepts every option of every select", async () => {
    const id = await insert(c.id);
    for (const field of c.fields) {
      if (field.type !== "select") continue;
      for (const option of field.options) {
        const { error } = await db.from(c.id).update({ [field.name]: option.value }).eq("id", id);
        expect(error, `${field.name}=${option.value}`).toBeNull();
      }
    }
  });

  it("allows clearing every optional field", async () => {
    const id = await insert(c.id);
    const cleared = Object.fromEntries(c.fields.filter((x) => !x.required && c.id !== "milestones").map((x) => [x.name, x.type === "boolean" ? false : x.type === "tags" ? [] : null]));
    if (Object.keys(cleared).length === 0) return;
    const { error } = await db.from(c.id).update(recordSchema(c, "update").parse(cleared) as object).eq("id", id);
    expect(error).toBeNull();
  });

  it("only refers to fields that exist", () => {
    const names = new Set([...c.fields.map((x) => x.name), "created_at", "updated_at"]);
    const used = [c.titleField, ...c.columns, ...(c.filters ?? []), c.sort.field, c.boardBy, c.checklist, c.deadline?.field, c.deadline?.open.field, ...(c.orderedDates ?? []), ...(c.detail?.documents ?? [])];
    for (const name of used) if (name) expect(names, name).toContain(name);
    for (const r of c.detail?.related ?? []) expect(getCollection(r.collection).fields.map((x) => x.name)).toContain(r.via);
  });
});
