import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-md border border-line-strong bg-surface text-ui text-ink placeholder:text-ink-3 transition-colors hover:border-ink-3 focus-visible:outline-offset-0 aria-invalid:border-danger disabled:opacity-60 max-md:text-base";

export const Input = ({ className, ...props }: ComponentProps<"input">) => <input className={cn(control, "h-8 px-2.5 max-md:h-10", className)} {...props} />;

export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea className={cn(control, "field-sizing-content min-h-20 px-2.5 py-1.5 leading-5", className)} {...props} />
);

/** The native control: it is fast, accessible and gives phones their own picker. */
export const Select = ({ className, children, ...props }: ComponentProps<"select">) => (
  <span className={cn("relative block", className)}>
    <select className={cn(control, "h-8 appearance-none truncate pr-7 pl-2.5 max-md:h-10")} {...props}>{children}</select>
    <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-ink-3" />
  </span>
);

export function FormField({ id, label, help, error, required, children }: { id: string; label: string; help?: string; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-ui font-medium text-ink-2">
        {label}
        {required && <span className="text-ink-3"> *</span>}
      </label>
      {children}
      {error ? <p id={`${id}-note`} className="text-ui text-danger">{error}</p> : help && <p id={`${id}-note`} className="text-ui text-ink-3">{help}</p>}
    </div>
  );
}
