import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { dayIn, plusDays } from "@/lib/dates";
import { newUser } from "./helpers";

let db: SupabaseClient;
beforeAll(async () => { db = (await newUser("tasks")).client; });

const today = dayIn("UTC");
const create = async (values: object) => (await db.from("tasks").insert(values).select("*").single()).data!;
const setStatus = (id: string, status: string) => db.from("tasks").update({ status }).eq("id", id);
const nextOf = async (id: string) => (await db.from("tasks").select("*").eq("previous_id", id)).data!;

describe("recurring tasks", () => {
  it("creates the next occurrence with fresh subtasks", async () => {
    const task = await create({ title: "Review", due_date: today, recurrence: "weekly", priority: "high" });
    const sub = await create({ title: "Step", parent_id: task.id });
    await setStatus(sub.id, "done");
    await setStatus(task.id, "done");
    const [next, ...rest] = await nextOf(task.id);
    expect(rest).toEqual([]);
    expect(next).toMatchObject({ title: "Review", status: "todo", due_date: plusDays(today, 7), recurrence: "weekly", priority: "high", completed_at: null });
    const { data: subs } = await db.from("tasks").select("title, status").eq("parent_id", next.id);
    expect(subs).toEqual([{ title: "Step", status: "todo" }]);
  });

  it("skips missed occurrences instead of piling them up", async () => {
    const task = await create({ title: "Old", due_date: plusDays(today, -30), recurrence: "weekly" });
    await setStatus(task.id, "done");
    expect((await nextOf(task.id))[0].due_date).toBe(plusDays(today, 5));
  });

  it("keeps the 31st across short months", async () => {
    const first = await create({ title: "Rent", due_date: "2035-01-31", recurrence: "monthly" });
    await setStatus(first.id, "done");
    const [feb] = await nextOf(first.id);
    expect(feb.due_date).toBe("2035-02-28");
    await setStatus(feb.id, "done");
    expect((await nextOf(feb.id))[0].due_date).toBe("2035-03-31");
  });

  it("weekday tasks skip the weekend", async () => {
    const friday = await create({ title: "Standup", due_date: "2035-01-05", recurrence: "weekdays" });
    await setStatus(friday.id, "done");
    expect((await nextOf(friday.id))[0].due_date).toBe("2035-01-08");
  });

  it("removes the next occurrence when completion is undone, so nothing is duplicated", async () => {
    const task = await create({ title: "Undo", due_date: today, recurrence: "daily" });
    await setStatus(task.id, "done");
    await setStatus(task.id, "todo");
    expect(await nextOf(task.id)).toEqual([]);
    await setStatus(task.id, "done");
    expect(await nextOf(task.id)).toHaveLength(1);
  });
});

describe("completion", () => {
  it("records and clears the completion time", async () => {
    const task = await create({ title: "Once" });
    await setStatus(task.id, "done");
    expect((await db.from("tasks").select("completed_at").eq("id", task.id).single()).data!.completed_at).toBeTruthy();
    await setStatus(task.id, "in_progress");
    expect((await db.from("tasks").select("completed_at").eq("id", task.id).single()).data!.completed_at).toBeNull();
    expect(await nextOf(task.id)).toEqual([]);
  });
});

describe("notes", () => {
  it("renaming a note updates links to it", async () => {
    const a = (await db.from("notes").insert({ title: "Pricing", content: "" }).select("id").single()).data!.id;
    const b = (await db.from("notes").insert({ title: "Other", content: "See [[Pricing]] and [[Pricing strategy]]" }).select("id").single()).data!.id;
    await db.from("notes").update({ title: "Pricing 101" }).eq("id", a);
    expect((await db.from("notes").select("content").eq("id", b).single()).data!.content).toBe("See [[Pricing 101]] and [[Pricing strategy]]");
  });
});
