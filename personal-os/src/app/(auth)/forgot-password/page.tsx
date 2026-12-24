import type { Metadata } from "next";
import Link from "next/link";
import { requestReset } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthForm title="Reset your password" action={requestReset} fields={["email"]} submit="Send reset link">
      <Link href="/login">Back to sign in</Link>
    </AuthForm>
  );
}
