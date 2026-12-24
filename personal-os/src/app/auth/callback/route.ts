import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { safePath } from "@/lib/safe-path";
import { createClient } from "@/lib/supabase/server";

/** Where emailed links land. Handles Supabase's default links and token_hash templates. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code"), tokenHash = params.get("token_hash"), type = params.get("type") as EmailOtpType | null;
  const supabase = await createClient();
  const result = code ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    : null;
  const target = result && !result.error ? safePath(params.get("next")) : "/login?error=link";
  return NextResponse.redirect(new URL(target, env().SITE_URL));
}
