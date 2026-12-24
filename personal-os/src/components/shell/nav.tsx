"use client";

import { CircleCheck, Brain, LayoutDashboard, LogOut, Menu as MenuIcon, Moon, Plus, Search, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { openPalette } from "./command-palette";
import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuSeparator, Sheet } from "@/components/ui/overlay";
import { collectionHref, modules } from "@/core/registry";
import { cn } from "@/lib/utils";

const isActive = (href: string, path: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="space-y-0.5">
      {modules.map((module) => {
        const active = isActive(module.href, path);
        const children = [
          ...module.collections.filter((c) => c.nav).map((c) => ({ label: c.label.many, href: collectionHref(c.id) })),
          ...(module.pages ?? []),
        ];
        const Icon = module.icon;
        return (
          <div key={module.id}>
            <Link href={module.href} onClick={onNavigate} aria-current={path === module.href ? "page" : undefined}
              className={cn("flex h-8 items-center gap-2.5 rounded-md px-2 text-ui font-medium text-ink-2 transition-colors hover:bg-hover hover:text-ink max-md:h-10", active && "bg-hover text-ink")}>
              <Icon aria-hidden className={cn("size-4 text-ink-3", active && "text-ink")} />
              {module.name}
            </Link>
            {active && children.length > 0 && (
              <div className="my-1 ml-4 border-l pl-2">
                {children.map((child) => (
                  <Link key={child.href} href={child.href} onClick={onNavigate} aria-current={path === child.href ? "page" : undefined}
                    className={cn("flex h-7 items-center rounded-md px-2 text-ui text-ink-3 transition-colors hover:text-ink max-md:h-9", isActive(child.href, path) && "bg-hover text-ink")}>
                    {child.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

function AccountMenu({ name, email }: { name: string; email: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Menu align="start" trigger={
      <button type="button" className="flex w-full items-center gap-2.5 rounded-md p-2 text-left hover:bg-hover">
        <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-2xs font-semibold text-accent uppercase">{(name || email).slice(0, 1)}</span>
        <span className="truncate text-ui font-medium">{name || email}</span>
      </button>
    }>
      <MenuItem asChild><Link href="/settings"><Settings />Settings</Link></MenuItem>
      <MenuItem onSelect={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}>
        {resolvedTheme === "light" ? <Moon /> : <Sun />}{resolvedTheme === "light" ? "Dark mode" : "Light mode"}
      </MenuItem>
      <MenuSeparator />
      <MenuItem onSelect={() => (document.getElementById("signout") as HTMLFormElement | null)?.submit()}><LogOut />Sign out</MenuItem>
    </Menu>
  );
}

const never = () => () => {};

/** The server cannot know the keyboard, so it assumes the common one. */
function Shortcut() {
  const mac = useSyncExternalStore(never, () => /mac|iphone|ipad/i.test(navigator.platform), () => false);
  return <kbd className="ml-auto font-sans text-2xs">{mac ? "⌘K" : "Ctrl K"}</kbd>;
}

export function Sidebar(account: { name: string; email: string }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-58 shrink-0 flex-col border-r px-3 py-3 md:flex print:hidden">
      <Link href="/" className="px-2 pt-1 pb-3 font-semibold tracking-tight">Personal OS</Link>
      <button type="button" onClick={() => openPalette()} className="mb-3 flex h-8 items-center gap-2 rounded-md border border-line-strong bg-surface px-2 text-ui text-ink-3 hover:border-ink-3">
        <Search aria-hidden className="size-3.5" />Search or capture<Shortcut />
      </button>
      <div className="-mx-1 flex-1 overflow-y-auto px-1"><NavLinks /></div>
      <AccountMenu {...account} />
      <form id="signout" action="/auth/signout" method="post" hidden />
    </aside>
  );
}

const tab = "flex flex-1 flex-col items-center gap-0.5 py-2 text-2xs font-medium text-ink-3";

export function MobileBar(account: { name: string; email: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const item = (href: string, label: string, Icon: typeof Search) => (
    <Link href={href} aria-current={isActive(href, path) ? "page" : undefined} className={cn(tab, isActive(href, path) && "text-ink")}><Icon aria-hidden className="size-5" />{label}</Link>
  );
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center border-t bg-surface pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">
        {item("/", "Today", LayoutDashboard)}
        {item("/tasks", "Tasks", CircleCheck)}
        <Button variant="primary" size="icon" aria-label="Search or capture" className="mx-2 rounded-full" onClick={() => openPalette()}><Plus /></Button>
        {item("/knowledge", "Knowledge", Brain)}
        <button type="button" onClick={() => setOpen(true)} className={tab}><MenuIcon aria-hidden className="size-5" />Menu</button>
      </div>
      <Sheet open={open} onOpenChange={setOpen} title="Personal OS">
        <div className="flex-1 overflow-y-auto p-3"><NavLinks onNavigate={() => setOpen(false)} /></div>
        <div className="border-t p-3"><AccountMenu {...account} /></div>
      </Sheet>
    </>
  );
}
