"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { findCollection } from "./registry";
import { fieldErrors, recordSchema } from "./schema";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type ActionResult<T = unknown> = ({ ok: true } & T) | { ok: false; error: string; fields?: Record<string, string> };

const CONSTRAINTS: Record<string, string> = {
  one_parent: "A milestone belongs to one project or one goal.",
  dates_in_order: "The end date must not be before the start date.",
  reviews_owner_id_kind_period_start_key: "You already have a review for this period.",
};

/** Explains a database refusal without leaking internals to the page. */
function explain(error: PostgrestError): string {
  const known = Object.entries(CONSTRAINTS).find(([name]) => error.message.includes(name));
  if (known) return known[1];
  console.error("Database error", error.code, error.message);
  if (error.code === "23503") return "The linked item no longer exists. Reload the page and try again.";
  if (error.code === "23514") return "One of the values is not allowed.";
  return "Could not save. Please try again.";
}

const uuid = z.guid();
const refresh = () => revalidatePath("/", "layout");

/** Creates a record, or updates the given fields of an existing one. Works for every collection. */
export async function saveRecord(collectionId: string, recordId: string | null, values: unknown): Promise<ActionResult<{ id: string }>> {
  await requireUser();
  const collection = findCollection(collectionId);
  if (!collection || (recordId !== null && !uuid.safeParse(recordId).success)) return { ok: false, error: "Unknown item." };

  const parsed = recordSchema(collection, recordId ? "update" : "create").safeParse(values);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };

  const supabase = await createClient();
  // The table is picked from the registry above, so it is a known name; see core/data.ts.
  const table = supabase.from(collection.id as "tasks");
  const row = parsed.data as { title: string };
  const { data, error } = recordId
    ? await table.update(row).eq("id", recordId).select("id").maybeSingle()
    : await table.insert(row).select("id").single();
  if (error) return { ok: false, error: explain(error) };
  if (!data) return { ok: false, error: "This item no longer exists." };
  refresh();
  return { ok: true, id: data.id };
}

export async function deleteRecord(collectionId: string, recordId: string): Promise<ActionResult> {
  await requireUser();
  const collection = findCollection(collectionId);
  if (!collection || !uuid.safeParse(recordId).success) return { ok: false, error: "Unknown item." };
  const supabase = await createClient();
  const { error } = await supabase.from(collection.id as "tasks").delete().eq("id", recordId);
  if (error) return { ok: false, error: explain(error) };
  refresh();
  return { ok: true };
}

/** Pins a task as a priority for a day, or unpins it. */
export async function setTaskFocus(taskId: string, on: boolean): Promise<ActionResult> {
  const user = await requireUser();
  if (!uuid.safeParse(taskId).success) return { ok: false, error: "Unknown task." };
  const supabase = await createClient();
  const { error } = await supabase.from("tasks").update({ focus_on: on ? user.today : null }).eq("id", taskId);
  if (error) return { ok: false, error: explain(error) };
  refresh();
  return { ok: true };
}

export async function addSubtask(parentId: string, title: string): Promise<ActionResult> {
  await requireUser();
  const parsed = z.object({ parentId: uuid, title: z.string().trim().min(1).max(500) }).safeParse({ parentId, title });
  if (!parsed.success) return { ok: false, error: "Give the subtask a title of up to 500 characters." };
  const supabase = await createClient();
  const { data: parent } = await supabase.from("tasks").select("category").eq("id", parentId).maybeSingle();
  if (!parent) return { ok: false, error: "This task no longer exists." };
  const { error } = await supabase.from("tasks").insert({ title: parsed.data.title, parent_id: parentId, category: parent.category });
  if (error) return { ok: false, error: explain(error) };
  refresh();
  return { ok: true };
}

export async function setHabitLog(habitId: string, day: string, done: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = z.object({ habitId: uuid, day: z.iso.date() }).safeParse({ habitId, day });
  if (!parsed.success || day > user.today) return { ok: false, error: "You can only log today or earlier." };
  const supabase = await createClient();
  const { error } = done
    ? await supabase.from("habit_logs").upsert({ habit_id: habitId, logged_on: day }, { onConflict: "habit_id,logged_on", ignoreDuplicates: true })
    : await supabase.from("habit_logs").delete().eq("habit_id", habitId).eq("logged_on", day);
  if (error) return { ok: false, error: explain(error) };
  refresh();
  return { ok: true };
}

const optionalUrl = z.preprocess((v) => (v === "" ? null : v), z.url({ protocol: /^https?$/, error: "Enter a full link starting with https://" }).max(500).nullable());
const optionalText = (max: number) => z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().max(max, `Keep it under ${max} characters`).nullable());

const profileSchema = z.strictObject({
  display_name: z.string().trim().min(1, "Enter your name").max(120),
  headline: optionalText(200),
  bio: optionalText(4000),
  location: optionalText(120),
  contact_email: z.preprocess((v) => (v === "" ? null : v), z.email("Enter a valid email address").nullable()),
  website_url: optionalUrl,
  linkedin_url: optionalUrl,
  github_url: optionalUrl,
  timezone: z.string().refine((v) => { try { new Intl.DateTimeFormat("en", { timeZone: v }); return true; } catch { return false; } }, "Choose a time zone"),
  week_starts_on: z.union([z.literal(0), z.literal(1)]),
  public_enabled: z.boolean(),
  public_slug: z.preprocess((v) => (v === "" ? null : v), z.string().regex(/^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/, "Use 3 to 40 lowercase letters, numbers or dashes").nullable()),
}).partial().refine((p) => !p.public_enabled || p.public_slug !== null, { path: ["public_slug"], error: "Choose an address first" });

export async function saveProfile(values: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("owner_id", user.id);
  // The address is the only profile field that has to be unique.
  if (error?.code === "23505") return { ok: false, error: "Check the highlighted fields.", fields: { public_slug: "That address is taken. Try another one." } };
  if (error) return { ok: false, error: explain(error) };
  refresh();
  return { ok: true };
}
