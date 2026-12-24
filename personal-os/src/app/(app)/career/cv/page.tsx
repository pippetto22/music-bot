import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/components/print-button";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { listRecords } from "@/core/data";
import { getCollection, getField } from "@/core/registry";
import type { RecordRow } from "@/core/types";
import { formatDay } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { Entry, period, Section } from "@/modules/career/entries";
import { FileUser } from "lucide-react";

export const metadata: Metadata = { title: "CV" };

const text = (v: unknown) => (typeof v === "string" && v ? v : null);
const levelLabel = (value: unknown) => { const f = getField(getCollection("skills"), "level"); return f?.type === "select" ? f.options.find((o) => o.value === value)?.label : null; };

/** Always up to date, because it is generated from the Career module. Print it to get a PDF. */
export default async function CvPage() {
  const { profile, email } = await requireUser();
  const [experiences, activities, achievements, skills, certifications] = await Promise.all([listRecords("experiences"), listRecords("activities"), listRecords("achievements"), listRecords("skills"), listRecords("certifications")]);
  const education = experiences.filter((e) => e.kind === "education"), work = experiences.filter((e) => e.kind !== "education");
  const earned = certifications.filter((c) => c.status === "earned");
  const experience = (rows: RecordRow[]) => <ul className="space-y-3">{rows.map((e) => <Entry key={e.id} title={String(e.role)} subtitle={text(e.organization)} meta={[period(text(e.start_date), text(e.end_date)), e.location].filter(Boolean).join(", ")} body={text(e.description)} />)}</ul>;
  const links = [profile.contact_email ?? email, profile.location, profile.website_url, profile.linkedin_url, profile.github_url].filter(Boolean) as string[];
  const empty = experiences.length + activities.length + achievements.length + skills.length + earned.length === 0;
  return (
    <>
      <div className="print:hidden"><PageHeader title="CV" description="Generated from your Career module." actions={<><Button asChild><Link href="/settings#profile">Edit profile</Link></Button>{!empty && <PrintButton />}</>} /></div>
      {empty ? <EmptyState icon={FileUser} title="Your CV writes itself" className="rounded-xl border border-dashed border-line-strong" action={<Button asChild><Link href="/career/experiences?new=1">Add experience</Link></Button>}>Add experience, activities, achievements and skills in Career. They appear here, ready to print.</EmptyState> : (
        <article className="mx-auto max-w-3xl space-y-7 rounded-xl border bg-surface p-6 sm:p-10 print:max-w-none print:border-0 print:p-0">
          <header>
            <h1 className="text-2xl font-semibold tracking-tight">{profile.display_name}</h1>
            {profile.headline && <p className="text-ink-2">{profile.headline}</p>}
            <p className="mt-2 flex flex-wrap gap-x-4 text-ui text-ink-3">{links.map((l) => <span key={l}>{l.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>)}</p>
            {profile.bio && <p className="mt-3 max-w-[72ch] whitespace-pre-line">{profile.bio}</p>}
          </header>
          {education.length > 0 && <Section title="Education">{experience(education)}</Section>}
          {work.length > 0 && <Section title="Experience">{experience(work)}</Section>}
          {activities.length > 0 && <Section title="Activities"><ul className="space-y-3">{activities.map((a) => <Entry key={a.id} title={text(a.role) ? `${a.role}, ${a.title}` : String(a.title)} subtitle={text(a.organization)} meta={period(text(a.start_date), text(a.end_date))} body={text(a.description)} />)}</ul></Section>}
          {achievements.length > 0 && <Section title="Achievements"><ul className="space-y-2">{achievements.map((a) => <Entry key={a.id} title={String(a.title)} meta={a.achieved_on ? formatDay(String(a.achieved_on), "MMM yyyy") : null} body={text(a.description)} />)}</ul></Section>}
          {earned.length > 0 && <Section title="Certifications"><ul className="space-y-2">{earned.map((c) => <Entry key={c.id} title={String(c.title)} subtitle={text(c.issuer)} meta={c.issued_on ? formatDay(String(c.issued_on), "MMM yyyy") : null} />)}</ul></Section>}
          {skills.length > 0 && <Section title="Skills"><ul className="flex flex-wrap gap-x-5 gap-y-1">{skills.map((s) => <li key={s.id}>{String(s.name)} <span className="text-ink-3">{levelLabel(s.level)}</span></li>)}</ul></Section>}
        </article>
      )}
    </>
  );
}
