import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { formatDay } from "@/lib/dates";
import { Entry, period, Section } from "@/modules/career/entries";
import { getPortfolio } from "@/modules/career/portfolio";

const load = cache(async (slug: string) => (await getPortfolio(slug)) ?? notFound());

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const p = await load((await params).slug);
  return { title: { absolute: p.display_name }, description: p.headline ?? undefined };
}

/** The only page a visitor can open without signing in, and only after you publish it. */
export default async function PortfolioPage({ params }: PageProps<"/p/[slug]">) {
  const p = await load((await params).slug);
  const links = [["Email", p.contact_email && `mailto:${p.contact_email}`], ["Website", p.website_url], ["LinkedIn", p.linkedin_url], ["GitHub", p.github_url]] as const;
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-5 py-14 sm:py-20">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{p.display_name}</h1>
        {p.headline && <p className="mt-1 text-base text-ink-2">{p.headline}</p>}
        {p.bio && <p className="mt-5 max-w-[65ch] text-base leading-7 whitespace-pre-line">{p.bio}</p>}
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-ink-2">{p.location && <span>{p.location}</span>}{links.map(([label, href]) => href && <a key={label} href={href} rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">{label}</a>)}</p>
      </header>
      {p.projects.length > 0 && <Section title="Projects"><ul className="space-y-4">{p.projects.map((x) => <Entry key={x.id} title={x.title} href={x.url} meta={period(x.start_date, x.end_date)} body={x.summary} />)}</ul></Section>}
      {p.experiences.length > 0 && <Section title="Experience"><ul className="space-y-4">{p.experiences.map((x) => <Entry key={x.id} title={x.role} subtitle={x.organization} meta={period(x.start_date, x.end_date)} body={x.description} />)}</ul></Section>}
      {p.activities.length > 0 && <Section title="Activities"><ul className="space-y-4">{p.activities.map((x) => <Entry key={x.id} title={x.role ? `${x.role}, ${x.title}` : x.title} subtitle={x.organization} meta={period(x.start_date, x.end_date)} body={x.description} />)}</ul></Section>}
      {p.achievements.length > 0 && <Section title="Achievements"><ul className="space-y-3">{p.achievements.map((x) => <Entry key={x.id} title={x.title} meta={x.achieved_on && formatDay(x.achieved_on, "MMM yyyy")} body={x.description} />)}</ul></Section>}
      {p.certifications.length > 0 && <Section title="Certifications"><ul className="space-y-2">{p.certifications.map((x) => <Entry key={x.id} title={x.title} href={x.url} subtitle={x.issuer} meta={x.issued_on && formatDay(x.issued_on, "MMM yyyy")} />)}</ul></Section>}
      {p.skills.length > 0 && <Section title="Skills"><ul className="flex flex-wrap gap-x-5 gap-y-1">{p.skills.map((x) => <li key={x.id}>{x.name} <span className="text-ink-3">{x.level}</span></li>)}</ul></Section>}
    </main>
  );
}
