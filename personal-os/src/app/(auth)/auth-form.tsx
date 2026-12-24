"use client";

import { useActionState } from "react";
import type { AuthState } from "./actions";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form";

const FIELDS = {
  name: { label: "Name", type: "text", autoComplete: "name", help: undefined },
  email: { label: "Email", type: "email", autoComplete: "email", help: undefined },
  password: { label: "Password", type: "password", autoComplete: "current-password", help: undefined },
  newPassword: { label: "Password", type: "password", autoComplete: "new-password", help: "At least 10 characters." },
} as const;

export function AuthForm({ title, action, fields, submit, next, children }: {
  title: string;
  action: (state: AuthState, data: FormData) => Promise<AuthState>;
  fields: (keyof typeof FIELDS)[];
  submit: string;
  next?: string;
  children?: React.ReactNode;
}) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <div className="rounded-xl border bg-surface p-5">
      <h1 className="mb-4 font-semibold">{title}</h1>
      {state?.notice ? <p role="status" className="text-ink-2">{state.notice}</p> : (
        <form action={run} className="space-y-4">
          {next && <input type="hidden" name="next" value={next} />}
          {fields.map((key) => {
            const { label, help, ...input } = FIELDS[key];
            const name = key === "newPassword" ? "password" : key;
            return (
              <FormField key={key} id={name} label={label} help={help}>
                <Input id={name} name={name} required {...input} defaultValue={name === "email" ? state?.email : undefined} />
              </FormField>
            );
          })}
          {state?.error && <p role="alert" className="text-ui text-danger">{state.error}</p>}
          <Button type="submit" variant="primary" disabled={pending} className="w-full max-md:h-10">{pending ? "One moment…" : submit}</Button>
        </form>
      )}
      {children && <div className="mt-4 flex justify-between text-ui text-ink-2 [&_a]:underline-offset-4 [&_a:hover]:underline">{children}</div>}
    </div>
  );
}
