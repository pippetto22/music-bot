import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

async function signOut() {
  await (await createClient()).auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL("/login", env().SITE_URL), 303);
}

export const POST = signOut;
/** Used when a session belongs to an account that no longer exists. */
export const GET = signOut;
