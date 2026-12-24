import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { dayIn, type WeekStart } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

/** The signed-in user with everything a page needs to know about them. Redirects otherwise. */
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const { data: profile, error } = await supabase.from("profiles").select("*").eq("owner_id", data.claims.sub).maybeSingle();
  if (error) throw new Error(`Could not load your profile: ${error.message}`);
  // A valid token for an account that no longer exists.
  if (!profile) redirect("/auth/signout");
  const timeZone = profile.timezone ?? "UTC";
  return {
    id: data.claims.sub,
    email: data.claims.email ?? "",
    profile,
    timeZone,
    today: dayIn(timeZone),
    weekStartsOn: profile.week_starts_on as WeekStart,
  };
});
