"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { env } from "@/lib/env";
import { safePath } from "@/lib/safe-path";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; notice?: string; email?: string } | null;

const email = z.email("Enter a valid email address");
const password = z.string().min(10, "Use at least 10 characters").max(72, "Use at most 72 characters");
const text = (data: FormData, key: string) => String(data.get(key) ?? "");

export async function signIn(_: AuthState, data: FormData): Promise<AuthState> {
  const address = text(data, "email").trim();
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: address, password: text(data, "password") });
  if (error) {
    const error_ = error.code === "email_not_confirmed" ? "Confirm your email first. Check your inbox for the link."
      : error.status === 429 ? "Too many attempts. Wait a few minutes and try again."
      : error.code === "invalid_credentials" || error.code === "validation_failed" ? "Email or password is incorrect."
      : "Could not reach the sign-in service. Please try again.";
    return { error: error_, email: address };
  }
  redirect(safePath(text(data, "next")));
}

export async function signUp(_: AuthState, data: FormData): Promise<AuthState> {
  const address = text(data, "email").trim();
  if (!env().ALLOW_SIGNUP) return { error: "Sign-up is closed.", email: address };
  const parsed = z.object({ name: z.string().trim().min(1, "Enter your name").max(120), email, password })
    .safeParse({ name: text(data, "name"), email: address, password: text(data, "password") });
  if (!parsed.success) return { error: parsed.error.issues[0]!.message, email: address };
  const supabase = await createClient();
  const { data: result, error } = await supabase.auth.signUp({
    email: parsed.data.email, password: parsed.data.password,
    options: { data: { display_name: parsed.data.name }, emailRedirectTo: `${env().SITE_URL}/auth/callback` },
  });
  if (error) {
    return {
      error: error.code === "signup_disabled" ? "Sign-up is closed."
        : error.code === "user_already_exists" ? "This email already has an account. Sign in instead."
        : error.code === "weak_password" ? "Choose a stronger password."
        : "Could not create the account. Please try again.",
      email: address,
    };
  }
  if (!result.session) return { notice: "Check your inbox and open the link to confirm your email." };
  redirect("/");
}

export async function requestReset(_: AuthState, data: FormData): Promise<AuthState> {
  const parsed = email.safeParse(text(data, "email").trim());
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${env().SITE_URL}/auth/callback?next=/reset-password` });
  if (error) {
    console.error("Password reset failed", error.code);
    if (error.status === 429) return { error: "Too many requests. Wait a few minutes and try again." };
  }
  // The same answer either way, so the form does not reveal who has an account.
  return { notice: "If that address has an account, a reset link is on its way." };
}

export async function updatePassword(_: AuthState, data: FormData): Promise<AuthState> {
  const parsed = password.safeParse(text(data, "password"));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  if (error) {
    return { error: error.code === "same_password" ? "Choose a password you are not using now." : error.code === "weak_password" ? "Choose a stronger password." : "Could not change the password. Request a new link and try again." };
  }
  // Anyone still signed in elsewhere has to sign in again.
  await supabase.auth.signOut({ scope: "others" });
  redirect("/");
}
