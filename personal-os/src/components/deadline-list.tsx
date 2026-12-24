import Link from "next/link";
import type { Deadline } from "@/core/deadlines";
import { countdown, formatDay, type DateString } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function DeadlineList({ deadlines, today }: { deadlines: Deadline[]; today: DateString }) {
  return (
    <ul className="px-2 pb-2">
      {deadlines.map((d) => (
        <li key={d.id}>
          <Link href={d.href} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-hover">
            <time dateTime={d.date} className="w-9 shrink-0 text-center leading-tight"><span className="tabular block font-medium">{formatDay(d.date, "d")}</span><span className="block text-2xs text-ink-3">{formatDay(d.date, "MMM")}</span></time>
            <span className="min-w-0 flex-1"><span className="block truncate">{d.title}</span><span className="block text-ui text-ink-3">{d.label}</span></span>
            <span className={cn("shrink-0 text-ui text-ink-3", d.date < today && "text-danger", d.date === today && "text-accent")}>{countdown(d.date, today)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
