import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signUp } from "../actions";
import { AuthForm } from "../auth-form";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Create account" };
export const dynamic = "force-dynamic";

export default function SignUpPage() {
  if (!env().ALLOW_SIGNUP) redirect("/login");
  return (
    <AuthForm title="Create your account" action={signUp} fields={["name", "email", "newPassword"]} submit="Create account">
      <Link href="/login">I already have an account</Link>
    </AuthForm>
  );
}
