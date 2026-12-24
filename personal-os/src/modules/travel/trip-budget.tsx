import { Card, CardHeader, Progress } from "@/components/ui/display";
import { listRecords } from "@/core/data";
import type { RecordRow } from "@/core/types";
import { formatMoney } from "@/lib/format";

export async function TripBudget({ record }: { record: RecordRow }) {
  const expenses = await listRecords("trip_expenses", { field: "trip_id", value: record.id });
  const spent = expenses.reduce((n, e) => n + Number(e.amount), 0);
  const budget = typeof record.budget === "number" ? record.budget : null;
  if (budget === null && spent === 0) return null;
  const currency = String(record.currency);
  const left = budget === null ? null : budget - spent;
  return (
    <Card>
      <CardHeader title="Budget" />
      <div className="space-y-2 p-4 pt-1">
        <p><span className="text-xl font-semibold">{formatMoney(spent, currency)}</span>{budget !== null && <span className="text-ink-3"> of {formatMoney(budget, currency)}</span>}</p>
        {budget !== null && budget > 0 && <Progress value={Math.min(1, spent / budget)} label="Budget used" />}
        {left !== null && <p className={left < 0 ? "text-ui text-danger" : "text-ui text-ink-3"}>{left < 0 ? `${formatMoney(-left, currency)} over budget` : `${formatMoney(left, currency)} left`}</p>}
      </div>
    </Card>
  );
}
