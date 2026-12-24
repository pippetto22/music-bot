import { Plus, Rocket } from "lucide-react";
import Link from "next/link";
import { DeadlineList } from "@/components/deadline-list";
import { SectionLinks } from "@/components/section-links";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui/display";
import { countRecords, listRecords } from "@/core/data";
import { upcoming } from "@/core/deadlines";
import { getCollection, getField, getModuleOf, newRecordHref } from "@/core/registry";
import { requireUser } from "@/lib/session";

export async function BusinessOverview() {
  const { today } = await requireUser();
  const collections = getModuleOf("startups").collections;
  const nav = collections.filter((c) => c.nav);
  const [startups, experiments, deadlines, ...counts] = await Promise.all([
    listRecords("startups"), listRecords("experiments"), upcoming(today, 60, collections.map((c) => c.id)), ...nav.map((c) => countRecords(c.id)),
  ]);
  const stageField = getField(getCollection("startups"), "stage");
  const stages = stageField?.type === "select" ? stageField.options : [];
  const running = experiments.filter((e) => e.status === "running");
  const active = startups.filter((s) => s.stage !== "paused" && s.stage !== "closed");
  return (
    <>
      <PageHeader title="Business" description="Ideas, startups and the evidence behind them." actions={<Button asChild variant="primary"><Link href={newRecordHref("startups")}><Plus />New startup</Link></Button>} />
      <div className="space-y-4">
        {active.length === 0 ? (
          <EmptyState icon={Rocket} title="No active ideas" className="rounded-xl border border-dashed border-line-strong" action={<Button asChild><Link href={newRecordHref("startups")}>Write down an idea</Link></Button>}>{getCollection("startups").empty}</EmptyState>
        ) : (
          <Card>
            <CardHeader title="From idea to growth" />
            <div className="grid gap-px border-t bg-line sm:grid-cols-5 [&>*]:bg-surface [&>:first-child]:rounded-bl-xl [&>:last-child]:rounded-br-xl">
              {stages.slice(0, 5).map((stage) => {
                const here = active.filter((s) => s.stage === stage.value);
                return (
                  <section key={stage.value} aria-label={stage.label} className="p-3">
                    <h3 className="mb-2 flex items-center gap-2"><Badge tone={stage.tone}>{stage.label}</Badge><span className="tabular text-ui text-ink-3">{here.length}</span></h3>
                    <ul className="space-y-2">{here.map((s) => <li key={s.id}><Link href={`/business/startups/${s.id}`} className="font-medium hover:underline">{String(s.name)}</Link>{s.one_liner && <p className="line-clamp-2 text-ui text-ink-3">{String(s.one_liner)}</p>}</li>)}</ul>
                  </section>
                );
              })}
            </div>
          </Card>
        )}
        {(running.length > 0 || deadlines.length > 0) && (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {running.length > 0 && <Card><CardHeader title="Experiments running" /><ul className="px-2 pb-2">{running.map((e) => <li key={e.id}><Link href={`/business/experiments/${e.id}`} className="block rounded-lg px-2 py-1.5 hover:bg-hover">{String(e.title)}<span className="block text-ui text-ink-3">{String(startups.find((s) => s.id === e.startup_id)?.name ?? "")}</span></Link></li>)}</ul></Card>}
            {deadlines.length > 0 && <Card><CardHeader title="Coming up" /><DeadlineList deadlines={deadlines.slice(0, 8)} today={today} /></Card>}
          </div>
        )}
        <SectionLinks collections={nav.map((c, i) => ({ id: c.id, count: counts[i]! }))} />
      </div>
    </>
  );
}
