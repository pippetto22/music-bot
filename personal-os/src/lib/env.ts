import "server-only";
import { z } from "zod";

const schema = z.object({
  SUPABASE_URL: z.url("SUPABASE_URL must be the URL of your Supabase project"),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1, "SUPABASE_PUBLISHABLE_KEY is missing"),
  SITE_URL: z.url("SITE_URL must be the address of this app").default("http://localhost:3000"),
  ALLOW_SIGNUP: z.enum(["true", "false"]).default("true").transform((v) => v === "true"),
});

let cached: z.infer<typeof schema> | undefined;

/** Read lazily, so a build does not need the secrets. */
export function env() {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Environment is not configured. See .env.example.\n${parsed.error.issues.map((i) => `- ${i.message}`).join("\n")}`);
  }
  return (cached = parsed.data);
}
