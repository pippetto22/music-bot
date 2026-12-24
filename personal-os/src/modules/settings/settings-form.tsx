"use client";

import { Download, ExternalLink, Upload } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/checkbox";
import { Card, CardHeader } from "@/components/ui/display";
import { FormField, Input, Select, Textarea } from "@/components/ui/form";
import { Confirm } from "@/components/ui/overlay";
import { saveProfile } from "@/core/actions";
import type { Database } from "@/lib/supabase/database.types";
import { plural } from "@/lib/format";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

/** Saves a group of profile fields and shows what is wrong next to the right one. */
function useGroup<K extends keyof Profile>(profile: Profile, keys: K[]) {
  const [values, setValues] = useState(() => Object.fromEntries(keys.map((k) => [k, profile[k]])) as Pick<Profile, K>);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const set = <T extends K>(key: T, value: Profile[T]) => { setValues((v) => ({ ...v, [key]: value })); setErrors(({ [key]: _, ...rest }) => rest); };
  const save = () => start(async () => {
    try {
      const result = await saveProfile(values);
      setErrors(result.ok ? {} : (result.fields ?? {}));
      if (result.ok) toast.success("Saved"); else toast.error(result.error);
    } catch {
      toast.error("No connection. Nothing was saved.");
    }
  });
  const field = (key: K, label: string, help?: string) => ({ id: key as string, label, help, error: errors[key as string] });
  const input = (key: K) => ({ id: key as string, value: String(values[key] ?? ""), "aria-invalid": Boolean(errors[key as string]) || undefined, "aria-describedby": `${String(key)}-note`, onChange: (e: { target: { value: string } }) => set(key, e.target.value as Profile[K]) });
  return { values, set, save, pending, field, input };
}

const Save = ({ pending }: { pending: boolean }) => <div className="flex justify-end"><Button type="submit" variant="primary" disabled={pending}>{pending ? "Saving…" : "Save"}</Button></div>;
const submit = (save: () => void) => (e: React.FormEvent) => { e.preventDefault(); save(); };

export function ProfileForm({ profile }: { profile: Profile }) {
  const g = useGroup(profile, ["display_name", "headline", "bio", "location", "contact_email", "website_url", "linkedin_url", "github_url"]);
  return (
    <Card id="profile">
      <CardHeader title="Profile" />
      <form noValidate onSubmit={submit(g.save)} className="grid gap-4 p-4 pt-1 sm:grid-cols-2 [&>:last-child]:sm:col-span-2">
        <FormField {...g.field("display_name", "Name")}><Input {...g.input("display_name")} autoComplete="name" /></FormField>
        <FormField {...g.field("location", "Location")}><Input {...g.input("location")} /></FormField>
        <div className="sm:col-span-2"><FormField {...g.field("headline", "Headline", "One line about you, used on your CV and portfolio.")}><Input {...g.input("headline")} /></FormField></div>
        <div className="sm:col-span-2"><FormField {...g.field("bio", "About")}><Textarea {...g.input("bio")} /></FormField></div>
        <FormField {...g.field("contact_email", "Contact email", "Shown on your CV and portfolio. Your sign-in email stays private.")}><Input type="email" {...g.input("contact_email")} /></FormField>
        <FormField {...g.field("website_url", "Website")}><Input type="url" placeholder="https://" {...g.input("website_url")} /></FormField>
        <FormField {...g.field("linkedin_url", "LinkedIn")}><Input type="url" placeholder="https://" {...g.input("linkedin_url")} /></FormField>
        <FormField {...g.field("github_url", "GitHub")}><Input type="url" placeholder="https://" {...g.input("github_url")} /></FormField>
        <Save pending={g.pending} />
      </form>
    </Card>
  );
}

const never = () => () => {};

export function PreferencesForm({ profile, zones }: { profile: Profile; zones: string[] }) {
  const g = useGroup(profile, ["timezone", "week_starts_on"]);
  const { theme, setTheme } = useTheme();
  // The theme is stored in the browser, so the server cannot know it.
  const mounted = useSyncExternalStore(never, () => true, () => false);
  return (
    <Card>
      <CardHeader title="Preferences" />
      <form onSubmit={submit(g.save)} className="grid gap-4 p-4 pt-1 sm:grid-cols-2 [&>:last-child]:sm:col-span-2">
        <FormField {...g.field("timezone", "Time zone", "Decides when your day starts.")}><Select {...g.input("timezone")}>{[...new Set([...(g.values.timezone ? [g.values.timezone] : ["UTC"]), ...zones])].map((z) => <option key={z} value={z}>{z.replaceAll("_", " ")}</option>)}</Select></FormField>
        <FormField {...g.field("week_starts_on", "Week starts on")}><Select id="week_starts_on" value={g.values.week_starts_on} onChange={(e) => g.set("week_starts_on", Number(e.target.value))}><option value={1}>Monday</option><option value={0}>Sunday</option></Select></FormField>
        <FormField id="theme" label="Theme" help="Applies to this browser straight away."><Select id="theme" value={mounted ? theme : "dark"} onChange={(e) => setTheme(e.target.value)}><option value="dark">Dark</option><option value="light">Light</option><option value="system">Match this device</option></Select></FormField>
        <Save pending={g.pending} />
      </form>
    </Card>
  );
}

export function PortfolioForm({ profile, siteUrl, publicItems }: { profile: Profile; siteUrl: string; publicItems: number }) {
  const g = useGroup(profile, ["public_enabled", "public_slug"]);
  return (
    <Card id="portfolio">
      <CardHeader title="Public portfolio" action={profile.public_enabled && profile.public_slug ? <Button asChild variant="ghost" size="sm"><Link href={`/p/${profile.public_slug}`} target="_blank">View<ExternalLink /></Link></Button> : undefined} />
      <form noValidate onSubmit={submit(g.save)} className="space-y-4 p-4 pt-1">
        <p className="text-ui text-ink-2">While this is on, anyone with the address can see your profile and the career items and projects marked “Show in public portfolio”. You have {plural(publicItems, "item")} marked. Nothing else is ever public.</p>
        <label className="flex items-center justify-between gap-3 font-medium">Publish my portfolio<Switch checked={g.values.public_enabled} onCheckedChange={(v) => g.set("public_enabled", v)} /></label>
        <FormField {...g.field("public_slug", "Address", `${siteUrl.replace(/^https?:\/\//, "")}/p/${g.values.public_slug || "your-name"}`)}><Input {...g.input("public_slug")} onChange={(e) => g.set("public_slug", e.target.value.toLowerCase().replace(/[\s_]+/g, "-"))} placeholder="your-name" /></FormField>
        <Save pending={g.pending} />
      </form>
    </Card>
  );
}

export function BackupCard() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pending, start] = useTransition();
  const restore = () => file && start(async () => {
    try {
      // Compressed, so years of notes still fit through the size limits of web hosts.
      const body = await new Response(file.stream().pipeThrough(new CompressionStream("gzip"))).blob();
      const response = await fetch("/api/backup", { method: "POST", headers: { "Content-Type": "application/gzip" }, body });
      const result = (await response.json()) as { restored?: number; error?: string };
      if (response.ok) { toast.success(`${plural(result.restored ?? 0, "item")} restored`); router.refresh(); } else toast.error(result.error ?? "The backup could not be restored.");
    } catch {
      toast.error("The backup could not be restored. Check your connection and try again.");
    }
  });
  return (
    <Card>
      <CardHeader title="Your data" />
      <div className="space-y-3 p-4 pt-1">
        <p className="text-ui text-ink-2">Download everything as one file, and keep a copy somewhere safe. Restoring adds missing items and overwrites changed ones. It never deletes anything.</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild><a href="/api/backup" download><Download />Download backup</a></Button>
          <Button disabled={pending} onClick={() => input.current?.click()}><Upload />{pending ? "Restoring…" : "Restore from file"}</Button>
          <input ref={input} type="file" accept="application/json,.json" aria-label="Backup file" className="sr-only" tabIndex={-1} onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
        </div>
      </div>
      <Confirm open={file !== null} onOpenChange={(o) => !o && setTimeout(() => setFile(null))} title="Restore this backup?" description={`Items in “${file?.name}” replace newer versions of the same items.`} action="Restore" onConfirm={restore} />
    </Card>
  );
}
