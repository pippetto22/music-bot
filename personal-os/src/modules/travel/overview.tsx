import { Plane, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, EmptyState, PageHeader, Stat } from "@/components/ui/display";
import { listRecords } from "@/core/data";
import { getCollection, newRecordHref } from "@/core/registry";
import type { RecordRow } from "@/core/types";
import { countdown, formatDay } from "@/lib/dates";
import { formatMoney, plural } from "@/lib/format";
import { requireUser } from "@/lib/session";

export async function TravelOverview() {
  const { today } = await requireUser();
  const trips = await listRecords("trips");
  const by = (...statuses: string[]) => trips.filter((t) => statuses.includes(String(t.status)));
  const planned = by("planning", "booked"), wishlist = by("wishlist"), past = by("completed").toReversed();
  const countries = new Set(past.flatMap((t) => (t.country ? [String(t.country).trim().toLowerCase()] : [])));
  const dates = (t: RecordRow) => (t.start_date ? `${formatDay(String(t.start_date), "d MMM yyyy")}${t.end_date ? ` – ${formatDay(String(t.end_date), "d MMM yyyy")}` : ""}` : "No dates yet");
  const list = (rows: RecordRow[], detail: (t: RecordRow) => string) => <ul className="px-2 pb-2">{rows.map((t) => <li key={t.id}><Link href={`/travel/trips/${t.id}`} className="block rounded-lg px-2 py-1.5 hover:bg-hover"><span className="font-medium">{String(t.title)}</span><span className="block text-ui text-ink-3">{[t.country, detail(t)].filter(Boolean).join(" · ")}</span></Link></li>)}</ul>;
  const add = <Button asChild variant="primary"><Link href={newRecordHref("trips")}><Plus />New trip</Link></Button>;
  const next = planned.find((t) => t.start_date && String(t.start_date) >= today);
  return (
    <>
      <PageHeader title="Travel" description="Trips you plan, take and remember." actions={trips.length > 0 && add} />
      {trips.length === 0 ? <EmptyState icon={Plane} title="No trips yet" action={add} className="rounded-xl border border-dashed border-line-strong">{getCollection("trips").empty}</EmptyState> : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Next trip" value={next ? countdown(String(next.start_date), today) : "None planned"} note={next && String(next.title)} />
            <Stat label="Countries visited" value={countries.size} /><Stat label="Trips taken" value={past.length} /><Stat label="On the wishlist" value={plural(wishlist.length, "place")} />
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <Card><CardHeader title="Upcoming" />{planned.length ? list(planned, dates) : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">Move a wishlist trip to Planning to start.</p>}</Card>
            <Card><CardHeader title="Wishlist" />{wishlist.length ? list(wishlist, (t) => (typeof t.budget === "number" ? `about ${formatMoney(t.budget, String(t.currency))}` : "")) : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">Where do you want to go?</p>}</Card>
            <Card><CardHeader title="Travel history" />{past.length ? list(past, dates) : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">Completed trips are kept here with your notes.</p>}</Card>
          </div>
        </div>
      )}
    </>
  );
}
