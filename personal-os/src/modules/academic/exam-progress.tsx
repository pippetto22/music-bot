import { Trend } from "@/components/charts/charts";
import { Card, CardHeader } from "@/components/ui/display";
import { listRecords } from "@/core/data";
import type { RecordRow } from "@/core/types";
import { formatDay } from "@/lib/dates";
import { formatNumber } from "@/lib/format";

export async function ExamProgress({ record }: { record: RecordRow }) {
  const sessions = (await listRecords("practice_sessions", { field: "exam_id", value: record.id }))
    .filter((s) => (s.kind === "full_test" || s.kind === "official") && typeof s.score === "number")
    .toSorted((a, b) => String(a.practiced_on).localeCompare(String(b.practiced_on)));
  const target = typeof record.target_score === "number" ? record.target_score : null;
  const latest = sessions.at(-1)?.score as number | undefined;
  const gap = target !== null && latest !== undefined ? target - latest : null;
  return (
    <Card>
      <CardHeader title="Score progress" meta={gap === null ? undefined : gap > 0 ? `${formatNumber(gap)} points to your target` : "Target reached"} />
      <div className="p-4 pt-2">
        {sessions.length < 2 ? <p className="text-ui text-ink-3">Log at least two full tests with a score under Practice to see the trend.</p> : (
          <Trend name="Score" target={target} caption={`Practice scores for ${record.name}`} data={sessions.map((s) => ({ label: formatDay(String(s.practiced_on), "d MMM"), title: `${s.focus}, ${formatDay(String(s.practiced_on))}`, value: s.score as number }))} />
        )}
      </div>
    </Card>
  );
}
