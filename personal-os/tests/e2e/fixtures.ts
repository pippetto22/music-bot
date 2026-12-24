import { test as base, expect, type Page } from "@playwright/test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { newUser } from "../db/helpers";
import type { Database } from "@/lib/supabase/database.types";

type Tables = Database["public"]["Tables"];

export interface Me {
  id: string;
  email: string;
  password: string;
  /** Speaks to the database as this user, to set up data and to check what was really stored. */
  db: SupabaseClient;
}

export async function signIn(page: Page, me: Pick<Me, "email" | "password">) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(me.email);
  await page.getByLabel("Password").fill(me.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Good");
}

/** Inserts a row and returns its id. */
export async function insert<T extends Exclude<keyof Tables, "profiles" | "habit_logs">>(me: Me, table: T, values: Omit<Tables[T]["Insert"], "id">): Promise<string> {
  const { data, error } = await me.db.from(table).insert(values as never).select("id").single();
  if (error) throw new Error(`${table}: ${error.message}`);
  return data.id as string;
}

export async function rows<T = Record<string, unknown>>(me: Me, table: string): Promise<T[]> {
  const { data, error } = await me.db.from(table).select("*");
  if (error) throw new Error(`${table}: ${error.message}`);
  return data as T[];
}

/** `me` is a fresh account, already signed in. Any error in the browser console fails the test. */
export const test = base.extend<{ me: Me; quiet: void }>({
  me: async ({ page }, use) => {
    const { client, id, email, password } = await newUser("Ada Tester");
    const { error } = await client.from("profiles").update({ timezone: "Europe/Rome" }).eq("owner_id", id);
    if (error) throw error;
    const me = { id, email, password, db: client };
    await signIn(page, me);
    await use(me);
  },
  quiet: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) problems.push(m.text()); });
    await use();
    expect(problems, "errors in the browser console").toEqual([]);
  }, { auto: true }],
});

export { expect };
