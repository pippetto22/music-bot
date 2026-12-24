import { Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AcademicOverview } from "./academic/overview";
import { BusinessOverview } from "./business/overview";
import { CareerOverview } from "./career/overview";
import { GoalsOverview } from "./goals/overview";
import { TravelOverview } from "./travel/overview";
import { DeadlineList } from "@/components/deadline-list";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, PageHeader } from "@/components/ui/display";
import { countRecords } from "@/core/data";
import { upcoming } from "@/core/deadlines";
import { newRecordHref } from "@/core/registry";
import type { ModuleDef } from "@/core/types";
import { requireUser } from "@/lib/session";
import { SectionLinks } from "@/components/section-links";

/** Hand-made landing pages. A module without one gets the generated overview below. */
export const overviews: Record<string, () => Promise<ReactNode>> = {
  academic: AcademicOverview, business: BusinessOverview, career: CareerOverview, goals: GoalsOverview, travel: TravelOverview,
};

export async function ModuleOverview({ module }: { module: ModuleDef }) {
  const { today } = await requireUser();
  const collections = module.collections.filter((c) => c.nav);
  const [deadlines, ...counts] = await Promise.all([upcoming(today, 60, module.collections.map((c) => c.id)), ...collections.map((c) => countRecords(c.id))]);
  return (
    <>
      <PageHeader title={module.name} description={module.description} actions={collections[0] && <Button asChild variant="primary"><Link href={newRecordHref(collections[0].id)}><Plus />New {collections[0].label.one.toLowerCase()}</Link></Button>} />
      <div className="space-y-4">
        <SectionLinks collections={collections.map((c, i) => ({ id: c.id, count: counts[i]! }))} />
        {deadlines.length > 0 && <Card><CardHeader title="Coming up" /><DeadlineList deadlines={deadlines.slice(0, 10)} today={today} /></Card>}
      </div>
    </>
  );
}
