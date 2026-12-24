"use client";

import { useSyncExternalStore } from "react";
import { useApp } from "@/components/shell/app-context";

const subscribe = (tick: () => void) => { const t = setInterval(tick, 10_000); return () => clearInterval(t); };
const minute = () => Math.floor(Date.now() / 60_000);

/** Greeting with a live clock, in the user's own time zone. */
export function Greeting({ name, now }: { name: string; now: number }) {
  const { timeZone } = useApp();
  const at = new Date(useSyncExternalStore(subscribe, minute, () => Math.floor(now / 60_000)) * 60_000);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(at));
  const part = hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = name.trim().split(/\s+/)[0];
  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">{part}{first && `, ${first}`}</h1>
      <p className="text-ink-3">{new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long" }).format(at)}, <span className="tabular">{new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(at)}</span></p>
    </>
  );
}
