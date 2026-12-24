import { Plus, Target } from "lucide-react";
import Link from "next/link";
import { academicSummary } from "./data";
import { ExamRows } from "./exam-rows";
import { Bars } from "@/components/charts/charts";
import { DeadlineList } from "@/components/deadline-list";
import { SectionLinks } from "@/components/section-links";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, EmptyState, PageHeader, Stat } from "@/components/ui/display";
import { countRecords } from "@/core/data";
import { upcoming } from "@/core/deadlines";
import { getModuleOf, newRecordHref } from "@/core/registry";
import { formatDay, plusDays } from "@/lib/dates";
import { formatMinutes } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { periodStats } from "@/modules/goals/data";

export async function AcademicOverview() {
  const { today } = await requireUser();
  const collections = getModuleOf("exams").collections;
  const nav = collections.filter((c) => c.nav);
  const [summary, deadlines, stats, ...counts] = await Promise.all([
    academicSummary(), upcoming(today, 90, collections.map((c) => c.id)), periodStats(plusDays(today, -13), today), ...nav.map((c) => countRecords(c.id)),
  ]);
  const { applications, essays, letters } = summary;
  return (
    <>
      <PageHeader title="Academic" description="University applications, exams and coursework." actions={<><Button asChild><Link href={newRecordHref("study_sessions")}>Log study session</Link></Button><Button asChild variant="primary"><Link href={newRecordHref("applications")}><Plus />New application</Link></Button></>} />
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Applications submitted" value={`${applications.submitted} of ${applications.total}`} note={applications.accepted > 0 ? `${applications.accepted} accepted` : undefined} />
          <Stat label="Essays final" value={`${essays.final} of ${essays.total}`} />
          <Stat label="Letters received" value={`${letters.submitted} of ${letters.total}`} />
          <Stat label="Studied, last 14 days" value={formatMinutes(stats.minutes)} />
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Next deadlines" />
            {deadlines.length ? <DeadlineList deadlines={deadlines.slice(0, 8)} today={today} /> : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">Nothing due in the next 90 days.</p>}
          </Card>
          <div className="space-y-4">
            <Card>
              <CardHeader title="Exams" action={<Button asChild variant="ghost" size="sm"><Link href={newRecordHref("exams")}><Plus />Add</Link></Button>} />
              {summary.exams.length ? <ExamRows exams={summary.exams} today={today} /> : <EmptyState icon={Target} title="No exams yet" className="py-6">Add the SAT or TOEFL with a target score to follow your progress.</EmptyState>}
            </Card>
            {stats.minutes > 0 && (
              <Card>
                <CardHeader title="Study time" meta="last 14 days" />
                <div className="p-4 pt-2"><Bars caption="Minutes studied per day" series={[{ key: "minutes", name: "Study time", color: 2 }]} format={{ kind: "minutes" }} data={stats.days.map((d) => ({ label: formatDay(d.day, "d MMM"), title: formatDay(d.day, "EEEE d MMMM"), minutes: d.minutes }))} /></div>
              </Card>
            )}
          </div>
        </div>
        <SectionLinks collections={nav.map((c, i) => ({ id: c.id, count: counts[i]! }))} />
      </div>
    </>
  );
}
