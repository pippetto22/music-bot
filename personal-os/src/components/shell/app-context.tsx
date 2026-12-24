"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect } from "react";
import { saveProfile } from "@/core/actions";
import { dayIn, type DateString, type WeekStart } from "@/lib/dates";

interface AppContextValue { today: DateString; timeZone: string; weekStartsOn: WeekStart }

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp needs AppProvider");
  return value;
}

export function AppProvider({ children, needsTimeZone, ...value }: AppContextValue & { needsTimeZone: boolean; children: React.ReactNode }) {
  const router = useRouter();
  const { today, timeZone } = value;

  // First visit: adopt the device's time zone, so "today" is right from the start.
  useEffect(() => {
    if (needsTimeZone) void saveProfile({ timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  }, [needsTimeZone]);

  // A tab left open overnight shows the new day when you come back to it.
  useEffect(() => {
    const check = () => { if (!document.hidden && dayIn(timeZone) !== today) router.refresh(); };
    const timer = setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [router, timeZone, today]);

  return <AppContext value={value}>{children}</AppContext>;
}
