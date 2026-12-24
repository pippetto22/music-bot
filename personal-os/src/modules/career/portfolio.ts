import "server-only";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const text = z.string().nullable();
/** The exact shape get_public_portfolio() may return. Anything else is dropped here as well. */
const portfolio = z.object({
  display_name: z.string(), headline: text, bio: text, location: text, contact_email: text, website_url: text, linkedin_url: text, github_url: text,
  projects: z.array(z.object({ id: z.string(), title: z.string(), summary: text, url: text, start_date: text, end_date: text })),
  experiences: z.array(z.object({ id: z.string(), role: z.string(), organization: text, location: text, start_date: text, end_date: text, description: text })),
  activities: z.array(z.object({ id: z.string(), title: z.string(), organization: text, role: text, start_date: text, end_date: text, description: text })),
  achievements: z.array(z.object({ id: z.string(), title: z.string(), achieved_on: text, description: text })),
  certifications: z.array(z.object({ id: z.string(), title: z.string(), issuer: text, issued_on: text, url: text })),
  skills: z.array(z.object({ id: z.string(), name: z.string(), level: z.string() })),
});

export async function getPortfolio(slug: string) {
  const { data, error } = await (await createClient()).rpc("get_public_portfolio", { slug });
  if (error) throw new Error(`Could not load this portfolio: ${error.message}`);
  return data === null ? null : portfolio.parse(data);
}
