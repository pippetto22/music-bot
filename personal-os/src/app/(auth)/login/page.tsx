import type { Metadata } from "next";
import Link from "next/link";
import { signIn } from "../actions";
import { AuthForm } from "../auth-form";
import { env } from "@/lib/env";
import { safePath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;
  return (
    <>
      {error === "link" && <p role="alert" className="mb-4 text-ui text-danger">That link has expired or was already used. Request a new one.</p>}
      <AuthForm title="Sign in" action={signIn} fields={["email", "password"]} submit="Sign in" next={safePath(typeof next === "string" ? next : null)}>
        <Link href="/forgot-password">Forgot password?</Link>
        {env().ALLOW_SIGNUP && <Link href="/signup">Create account</Link>}
      </AuthForm>
    </>
  );
}
