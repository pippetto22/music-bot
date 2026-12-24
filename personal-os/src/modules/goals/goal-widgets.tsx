import { goalsWithProgress, periodStats } from "./data";
import { Bars } from "@/components/charts/charts";
import { Card, CardHeader, Progress } from "@/components/ui/display";
import type { RecordRow } from "@/core/types";
import { formatDay, monthOf, plusDays } from "@/lib/dates";
import { formatMinutes, formatNumber } from "@/lib/format";

export async function GoalProgressCard({ record }: { record: RecordRow }) {
  const goal = (await goalsWithProgress()).find((g) => g.id === record.id);
  if (!goal) return null;
  const unit = goal.metric_unit ? ` ${goal.metric_unit}` : "";
  return (
    <Card>
      <CardHeader title="Progress" />
      <div className="space-y-2 p-4 pt-1">
        <Progress value={goal.progress} label="Goal progress" />
        <p className="text-ui text-ink-3">
          {goal.metric_target !== null ? `${formatNumber(goal.metric_current ?? goal.metric_start)} of ${formatNumber(goal.metric_target)}${unit}, started at ${formatNumber(goal.metric_start)}`
            : goal.progress === null ? "Set a target number, or add milestones, to measure it." : "Based on milestones and the goals that contribute to it."}
        </p>
      </div>
    </Card>
  );
}

/** The facts of the period, so a review starts from what happened rather than from memory. */
export async function ReviewFacts({ record }: { record: RecordRow }) {
  const start = String(record.period_start);
  const end = record.kind === "monthly" ? monthOf(start).end : plusDays(start, 6);
  const stats = await periodStats(start, end);
  const facts = [["Tasks completed", stats.tasks], ["Time studied", formatMinutes(stats.minutes)], ["Habit check-ins", stats.habitDays], ["Practice sessions", stats.practice]] as const;
  return (
    <Card>
      <CardHeader title="What the numbers say" meta={`${formatDay(start, "d MMM")} – ${formatDay(end, "d MMM")}`} />
      <div className="p-4 pt-2">
        <dl className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{facts.map(([label, value]) => <div key={label}><dt className="text-ui text-ink-3">{label}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>
        <Bars caption="Tasks completed per day" series={[{ key: "tasks", name: "Tasks", color: 1 }]} format={{ kind: "number", unit: ["task", "tasks"] }} data={stats.days.map((d) => ({ label: formatDay(d.day, record.kind === "monthly" ? "d" : "EEE"), title: formatDay(d.day, "EEEE d MMMM"), tasks: d.tasks }))} />
      </div>
    </Card>
  );
}
