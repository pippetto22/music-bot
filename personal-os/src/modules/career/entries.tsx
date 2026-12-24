import { Markdown } from "@/components/markdown";
import { formatDay } from "@/lib/dates";

type Maybe = string | null | undefined;

export const period = (start: Maybe, end: Maybe): string =>
  start ? `${formatDay(start, "MMM yyyy")} – ${end ? formatDay(end, "MMM yyyy") : "present"}` : end ? formatDay(end, "MMM yyyy") : "";

/** Shared by the CV and the public portfolio. */
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="break-inside-avoid-page"><h2 className="mb-3 border-b pb-1 text-base font-semibold tracking-tight">{title}</h2>{children}</section>;
}

export function Entry({ title, subtitle, meta, body, href }: { title: string; subtitle?: Maybe; meta?: Maybe; body?: Maybe; href?: Maybe }) {
  return (
    <li className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-medium">{href ? <a href={href} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">{title}</a> : title}{subtitle && <span className="font-normal text-ink-2">, {subtitle}</span>}</h3>
        {meta && <span className="tabular text-ui text-ink-3">{meta}</span>}
      </div>
      {body && <Markdown className="mt-1 prose-p:my-1 prose-ul:my-1">{body}</Markdown>}
    </li>
  );
}
