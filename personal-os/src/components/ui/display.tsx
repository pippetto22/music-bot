import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { Tone } from "@/core/types";
import { cn } from "@/lib/utils";

const TONES: Record<Tone, string> = {
  neutral: "bg-hover text-ink-2",
  muted: "bg-hover text-ink-3",
  accent: "bg-accent-soft text-accent",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
};

export const Badge = ({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: Tone }) => (
  <span className={cn("inline-flex h-5 max-w-full items-center truncate rounded px-1.5 text-2xs font-medium whitespace-nowrap", TONES[tone], className)} {...props} />
);

export const Card = ({ className, ...props }: ComponentProps<"section">) => <section className={cn("min-w-0 rounded-xl border bg-surface", className)} {...props} />;

export function CardHeader({ title, meta, action, id }: { title: string; meta?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 px-4 pt-2">
      <h2 id={id} className="flex min-w-0 items-baseline gap-2 font-medium"><span className="truncate">{title}</span>{meta && <span className="tabular shrink-0 text-ui font-normal text-ink-3">{meta}</span>}</h2>
      {action && <div className="-mr-2">{action}</div>}
    </div>
  );
}

/** Progress is null when there is nothing to measure, which is different from 0%. */
export function Progress({ value, label, className }: { value: number | null; label: string; className?: string }) {
  if (value === null) return <span className={cn("text-ui text-ink-3", className)}>Not measured yet</span>;
  const percent = Math.round(value * 100);
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <span role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-1.5 min-w-12 flex-1 overflow-hidden rounded-full bg-hover">
        <span className={cn("block h-full rounded-full transition-[width] duration-300", percent === 100 ? "bg-success" : "bg-ink-2")} style={{ width: `${percent}%` }} />
      </span>
      <span className="tabular w-9 text-right text-ui text-ink-2">{percent}%</span>
    </span>
  );
}

export function EmptyState({ icon: Icon, title, children, action, className, page }: { icon: LucideIcon; title: string; children: ReactNode; action?: ReactNode; className?: string; /** The message is the whole page, so its title is the page heading. */ page?: boolean }) {
  const Title = page ? "h1" : "p";
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <Icon aria-hidden className="size-5 text-ink-3" />
      <Title className="mt-3 font-medium">{title}</Title>
      <p className="mt-1 max-w-sm text-ui text-pretty text-ink-3">{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Filters on one line: they wrap on wide screens and scroll sideways on a phone. */
export function FilterRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex min-w-0 items-center gap-2 max-md:-mx-4 max-md:-my-1 max-md:w-[calc(100%+2rem)] max-md:overflow-x-auto max-md:px-4 max-md:py-1 md:flex-1 md:flex-wrap [&>*]:shrink-0", className)}>{children}</div>;
}

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-ink-3">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border bg-surface px-4 py-3">
      <p className="truncate text-ui text-ink-3">{label}</p>
      <p className="mt-0.5 truncate text-xl font-semibold tracking-tight">{value}</p>
      {note && <p className="truncate text-ui text-ink-3">{note}</p>}
    </div>
  );
}

export const Skeleton = ({ className }: { className?: string }) => <div className={cn("animate-pulse rounded-md bg-hover", className)} />;
