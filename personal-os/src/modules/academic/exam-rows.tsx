import Link from "next/link";
import type { AcademicSummary } from "./data";
import { Progress } from "@/components/ui/display";
import { countdown, type DateString } from "@/lib/dates";
import { formatNumber } from "@/lib/format";

export function ExamRows({ exams, today }: { exams: AcademicSummary["exams"]; today: DateString }) {
  return (
    <ul className="px-2 pb-2">
      {exams.map((e) => (
        <li key={e.id}>
          <Link href={`/academic/exams/${e.id}`} className="block rounded-lg px-2 py-2 hover:bg-hover">
            <span className="flex items-baseline justify-between gap-3">
              <span className="truncate font-medium">{e.name}</span>
              <span className="tabular shrink-0 text-ui text-ink-2">{e.score === null ? "No score yet" : formatNumber(e.score)}{e.target_score !== null && <span className="text-ink-3"> / {formatNumber(e.target_score)} target</span>}</span>
            </span>
            {e.score !== null && e.target_score !== null && e.target_score > 0 && <Progress value={Math.min(1, e.score / e.target_score)} label={`${e.name}: score against target`} className="mt-1" />}
            {e.exam_date && e.status !== "completed" && <span className="text-ui text-ink-3">Exam {countdown(e.exam_date, today)}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
