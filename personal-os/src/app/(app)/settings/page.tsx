import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, PageHeader } from "@/components/ui/display";
import { env } from "@/lib/env";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { BackupCard, PortfolioForm, PreferencesForm, ProfileForm } from "@/modules/settings/settings-form";

export const metadata: Metadata = { title: "Settings" };

const PUBLIC_TABLES = ["projects", "experiences", "activities", "achievements", "certifications", "skills"] as const;

export default async function SettingsPage() {
  const { profile, email } = await requireUser();
  const supabase = await createClient();
  const counts = await Promise.all(PUBLIC_TABLES.map((t) => supabase.from(t).select("id", { count: "exact", head: true }).eq("is_public", true)));
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Settings" />
      <div className="space-y-4">
        <ProfileForm profile={profile} />
        <PreferencesForm profile={profile} zones={Intl.supportedValuesOf("timeZone")} />
        <PortfolioForm profile={profile} siteUrl={env().SITE_URL} publicItems={counts.reduce((n, c) => n + (c.count ?? 0), 0)} />
        <BackupCard />
        <Card>
          <CardHeader title="Account" />
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 pt-1">
            <p className="text-ui text-ink-2">Signed in as {email}</p>
            <div className="flex gap-2"><Button asChild><Link href="/reset-password">Change password</Link></Button><form action="/auth/signout" method="post"><Button type="submit">Sign out</Button></form></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
