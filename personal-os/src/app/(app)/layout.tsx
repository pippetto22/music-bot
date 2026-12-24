import { AppProvider } from "@/components/shell/app-context";
import { CommandPalette } from "@/components/shell/command-palette";
import { MobileBar, Sidebar } from "@/components/shell/nav";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { profile, email, today, timeZone, weekStartsOn } = await requireUser();
  const account = { name: profile.display_name, email };
  return (
    <AppProvider today={today} timeZone={timeZone} weekStartsOn={weekStartsOn} needsTimeZone={!profile.timezone}>
      <a href="#main" className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <div className="flex">
        <Sidebar {...account} />
        <main id="main" className="min-w-0 flex-1 px-4 pt-6 pb-28 md:px-8 md:pb-16 print:p-0"><div className="mx-auto max-w-6xl">{children}</div></main>
      </div>
      <MobileBar {...account} />
      <CommandPalette />
    </AppProvider>
  );
}
