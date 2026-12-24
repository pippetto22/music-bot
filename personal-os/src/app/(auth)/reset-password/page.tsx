import type { Metadata } from "next";
import { updatePassword } from "../actions";
import { AuthForm } from "../auth-form";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Choose a new password" };

/** Reached signed in, through the emailed link or from Settings. */
export default async function ResetPasswordPage() {
  await requireUser();
  return <AuthForm title="Choose a new password" action={updatePassword} fields={["newPassword"]} submit="Save password" />;
}
