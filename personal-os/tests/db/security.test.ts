import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { allCollections } from "@/core/registry";
import { anonymous, newUser } from "./helpers";

const tables = [...allCollections.map((c) => c.id), "habit_logs", "profiles", "project_stats", "goal_stats", "subtasks"];

let alice: { client: SupabaseClient; id: string }, bob: { client: SupabaseClient; id: string };
let project: string, task: string;
beforeAll(async () => {
  [alice, bob] = await Promise.all([newUser("alice"), newUser("bob")]);
  project = (await alice.client.from("projects").insert({ title: "Secret project" }).select("id").single()).data!.id;
  task = (await alice.client.from("tasks").insert({ title: "Secret task", project_id: project }).select("id").single()).data!.id;
});

describe("isolation between accounts", () => {
  it.each(tables)("anonymous visitors cannot read %s", async (t) => {
    const { data, error } = await anonymous().from(t).select("*").limit(1);
    expect(error?.code).toBe("42501");
    expect(data).toBeNull();
  });

  it("hides another account's rows", async () => {
    for (const t of tables) {
      const { data, error } = await bob.client.from(t).select("*").neq("owner_id", bob.id);
      expect(error, t).toBeNull();
      expect(data, t).toEqual([]);
    }
  });

  it("does not update or delete another account's rows", async () => {
    await bob.client.from("tasks").update({ title: "hacked" }).eq("id", task);
    await bob.client.from("tasks").delete().eq("id", task);
    const { data } = await alice.client.from("tasks").select("title").eq("id", task).single();
    expect(data?.title).toBe("Secret task");
  });

  it("does not create rows in another account's name", async () => {
    const { error } = await bob.client.from("tasks").insert({ title: "planted", owner_id: alice.id });
    expect(error?.code).toBe("42501");
  });

  it("does not link to another account's rows", async () => {
    const { error } = await bob.client.from("tasks").insert({ title: "probe", project_id: project });
    expect(error?.code).toBe("23503");
  });
});

describe("public portfolio", () => {
  const read = (slug: string) => anonymous().rpc("get_public_portfolio", { slug });

  it("shows only what was opted in, and only while it is switched on", async () => {
    const slug = `a-${crypto.randomUUID().slice(0, 8)}`;
    await alice.client.from("projects").insert({ title: "Public project", is_public: true, notes: "private notes" });
    await alice.client.from("profiles").update({ public_slug: slug }).eq("owner_id", alice.id);
    expect((await read(slug)).data).toBeNull();

    await alice.client.from("profiles").update({ public_enabled: true }).eq("owner_id", alice.id);
    const { data } = await read(slug);
    expect(data.projects.map((p: { title: string }) => p.title)).toEqual(["Public project"]);
    expect(JSON.stringify(data)).not.toMatch(/private notes|Secret|owner_id/);

    await alice.client.from("profiles").update({ public_enabled: false }).eq("owner_id", alice.id);
    expect((await read(slug)).data).toBeNull();
  });
});

describe("backup", () => {
  it("cannot be exported without signing in", async () => {
    expect((await anonymous().rpc("export_backup")).error).toBeTruthy();
  });

  it("restores deleted and changed data exactly, and moves to a new account", async () => {
    const { client, id } = await newUser("backup");
    const parent = (await client.from("goals").insert({ title: "Parent" }).select("id").single()).data!.id;
    const child = (await client.from("goals").insert({ title: "Child", parent_id: parent }).select("id").single()).data!.id;
    const habit = (await client.from("habits").insert({ title: "Read", goal_id: child }).select("id").single()).data!.id;
    await client.from("habit_logs").insert({ habit_id: habit, logged_on: "2026-01-05" });
    const weekly = (await client.from("tasks").insert({ title: "Weekly", due_date: "2026-01-05", recurrence: "weekly" }).select("id").single()).data!.id;
    await client.from("tasks").update({ status: "done" }).eq("id", weekly);
    await client.from("notes").insert({ title: "N", content: "see [[N]]", tags: ["x"] });

    const before = (await client.rpc("export_backup")).data;
    await client.from("goals").delete().eq("id", parent);
    await client.from("tasks").delete().neq("title", "");
    await client.from("notes").update({ content: "overwritten" }).eq("title", "N");

    const { error } = await client.rpc("restore_backup", { backup: before });
    expect(error).toBeNull();
    const after = (await client.rpc("export_backup")).data;
    const sorted = (b: { tables: Record<string, { id?: string }[]> }) =>
      Object.fromEntries(Object.entries(b.tables).map(([t, rows]) => [t, [...rows].sort((x, y) => String(x.id).localeCompare(String(y.id)))]));
    expect(sorted(after)).toEqual(sorted(before));

    // Someone else restoring the file must not touch or take over the original rows.
    const thief = await newUser("thief");
    expect((await thief.client.rpc("restore_backup", { backup: before })).error).toBeTruthy();
    expect((await client.from("goals").select("id").eq("owner_id", id)).data).toHaveLength(2);
  });

  it("rejects files that are not backups", async () => {
    const { client } = await newUser("junk");
    for (const backup of [{}, { format: "personal-os-backup", version: 1, tables: [] }, { format: "x" }]) {
      expect((await client.rpc("restore_backup", { backup })).error).toBeTruthy();
    }
  });
});
