import { FileUser, Plus } from "lucide-react";
import Link from "next/link";
import { DeadlineList } from "@/components/deadline-list";
import { SectionLinks } from "@/components/section-links";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, PageHeader, Stat } from "@/components/ui/display";
import { countRecords, listRecords } from "@/core/data";
import { upcoming } from "@/core/deadlines";
import { getModuleOf, newRecordHref } from "@/core/registry";
import { countdown, plusDays } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { requireUser } from "@/lib/session";

export async function CareerOverview() {
  const { today, profile } = await requireUser();
  const nav = getModuleOf("skills").collections.filter((c) => c.nav);
  const [opportunities, contacts, deadlines, ...counts] = await Promise.all([
    listRecords("opportunities"), listRecords("contacts"), upcoming(today, 90, ["opportunities"]), ...nav.map((c) => countRecords(c.id)),
  ]);
  const count = (...statuses: string[]) => opportunities.filter((o) => statuses.includes(String(o.status))).length;
  const followUps = contacts.filter((c) => c.follow_up_on && String(c.follow_up_on) <= plusDays(today, 14)).toSorted((a, b) => String(a.follow_up_on).localeCompare(String(b.follow_up_on)));
  return (
    <>
      <PageHeader title="Career" description={profile.headline ?? "Your profile, network and opportunities."} actions={<><Button asChild><Link href="/career/cv"><FileUser />View CV</Link></Button><Button asChild variant="primary"><Link href={newRecordHref("opportunities")}><Plus />New opportunity</Link></Button></>} />
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="To apply" value={count("saved", "applying")} /><Stat label="Applied" value={count("applied")} /><Stat label="Interviews" value={count("interview")} /><Stat label="Offers" value={count("offer")} />
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card><CardHeader title="Application deadlines" />{deadlines.length ? <DeadlineList deadlines={deadlines.slice(0, 6)} today={today} /> : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">No open deadlines in the next 90 days.</p>}</Card>
          <Card>
            <CardHeader title="Follow up" meta="next 14 days" />
            {followUps.length ? <ul className="px-2 pb-2">{followUps.map((c) => <li key={c.id}><Link href={`/career/contacts/${c.id}`} className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-hover"><span className="truncate">{String(c.name)}{c.organization && <span className="text-ink-3"> · {String(c.organization)}</span>}</span><span className={cn("shrink-0 text-ui text-ink-3", String(c.follow_up_on) < today && "text-danger")}>{countdown(String(c.follow_up_on), today)}</span></Link></li>)}</ul>
              : <p className="px-4 pt-1 pb-4 text-ui text-ink-3">Set a follow-up date on a contact and it appears here.</p>}
          </Card>
        </div>
        <SectionLinks collections={nav.map((c, i) => ({ id: c.id, count: counts[i]! }))} />
        <p className="text-ui text-ink-3">Your public portfolio is {profile.public_enabled ? <Link href={`/p/${profile.public_slug}`} className="text-info underline underline-offset-2 hover:decoration-2">live</Link> : "off"}. Manage it in <Link href="/settings#portfolio" className="text-info underline underline-offset-2 hover:decoration-2">Settings</Link>.</p>
      </div>
    </>
  );
}
