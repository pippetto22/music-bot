import { Bars } from "@/components/charts/charts";
import { Card, CardHeader } from "@/components/ui/display";
import { listRecords } from "@/core/data";
import type { RecordRow } from "@/core/types";
import { formatDay, monthOf, plusMonths } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { requireUser } from "@/lib/session";

/** Shown once there is something to show. */
export async function StartupFinances({ record }: { record: RecordRow }) {
  const [rows, { today }] = await Promise.all([listRecords("transactions", { field: "startup_id", value: record.id }), requireUser()]);
  if (rows.length === 0) return null;
  const currency = String(record.currency);
  const sum = (kind: string, month?: string) => rows.filter((r) => r.kind === kind && (!month || String(r.occurred_on).startsWith(month))).reduce((n, r) => n + Number(r.amount), 0);
  const revenue = sum("revenue"), expense = sum("expense");
  const months = Array.from({ length: 6 }, (_, i) => plusMonths(monthOf(today).start, i - 5));
  return (
    <Card>
      <CardHeader title="Finances" meta="last 6 months" />
      <div className="p-4 pt-2">
        <dl className="mb-4 grid grid-cols-3 gap-3">
          {[["Revenue", revenue], ["Expenses", expense], ["Result to date", revenue - expense]].map(([label, value]) => <div key={String(label)}><dt className="text-ui text-ink-3">{label}</dt><dd className="truncate font-semibold">{formatMoney(Number(value), currency)}</dd></div>)}
        </dl>
        <Bars caption="Revenue and expenses by month" format={{ kind: "money", currency }} series={[{ key: "revenue", name: "Revenue", color: 2 }, { key: "expense", name: "Expenses", color: 1 }]}
          data={months.map((m) => ({ label: formatDay(m, "MMM"), title: formatDay(m, "MMMM yyyy"), revenue: sum("revenue", m.slice(0, 7)), expense: sum("expense", m.slice(0, 7)) }))} />
      </div>
    </Card>
  );
}
