import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

for (const line of readFileSync(".env.local", "utf8").split("\n")) {
  const [key, ...rest] = line.split("=");
  if (key && !key.startsWith("#") && rest.length) process.env[key] ??= rest.join("=");
}

const url = process.env.SUPABASE_URL!;
if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url)) throw new Error("Database tests only run against a local Supabase.");

const options = { auth: { persistSession: false, autoRefreshToken: false } };
/** Untyped on purpose: these tests send things the app never would. */
export const anonymous = () => createClient(url, process.env.SUPABASE_PUBLISHABLE_KEY!, options);

export async function newUser(name = "test") {
  const client = anonymous();
  const email = `${name.toLowerCase().replaceAll(" ", "-")}-${crypto.randomUUID()}@example.com`, password = "correct-horse-battery";
  const { data, error } = await client.auth.signUp({
    email, password, options: { data: { display_name: name } },
  });
  if (error || !data.user) throw error ?? new Error("sign-up failed");
  return { client, id: data.user.id, email, password };
}
