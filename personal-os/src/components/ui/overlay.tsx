"use client";

import { X } from "lucide-react";
import { AlertDialog, Dialog as D, DropdownMenu, Popover as P } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

const backdrop = "fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in";

function Frame({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className: string }) {
  return (
    <D.Portal>
      <D.Overlay className={backdrop} />
      <D.Content className={cn("fixed z-50 flex flex-col border border-line bg-raised shadow-2xl focus:outline-none", className)} {...(description ? {} : { "aria-describedby": undefined })}>
        <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
          <div>
            <D.Title className="font-semibold">{title}</D.Title>
            {description && <D.Description className="text-ui text-ink-3">{description}</D.Description>}
          </div>
          <D.Close asChild><Button variant="ghost" size="icon-sm" aria-label="Close" className="-mt-0.5 -mr-1"><X /></Button></D.Close>
        </div>
        {children}
      </D.Content>
    </D.Portal>
  );
}

type FrameProps = { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children: ReactNode };

/** Side panel for editing. Fills the screen on a phone. */
export const Sheet = ({ open, onOpenChange, ...props }: FrameProps) => (
  <D.Root open={open} onOpenChange={onOpenChange}><Frame {...props} className="inset-y-0 right-0 w-full animate-sheet border-y-0 border-r-0 sm:w-[30rem]" /></D.Root>
);

export const Dialog = ({ open, onOpenChange, ...props }: FrameProps) => (
  <D.Root open={open} onOpenChange={onOpenChange}><Frame {...props} className="top-[12vh] left-1/2 max-h-[76vh] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 rounded-xl" /></D.Root>
);

/** Asks before something that cannot be undone. */
export function Confirm({ open, onOpenChange, title, description, action, onConfirm }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description: string; action: string; onConfirm: () => void }) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={backdrop} />
        <AlertDialog.Content className="fixed top-1/3 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 rounded-xl border bg-raised p-4 shadow-2xl">
          <AlertDialog.Title className="font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-1 text-ui text-ink-2">{description}</AlertDialog.Description>
          <div className="mt-4 flex justify-end gap-2">
            <AlertDialog.Cancel asChild><Button>Cancel</Button></AlertDialog.Cancel>
            <AlertDialog.Action asChild><Button variant="danger" onClick={onConfirm}>{action}</Button></AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

const panel = "z-50 rounded-lg border bg-raised shadow-xl data-[state=open]:animate-in";

export function Menu({ trigger, children, align = "end" }: { trigger: ReactNode; children: ReactNode; align?: "start" | "end" }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align={align} sideOffset={4} className={cn(panel, "max-h-(--radix-dropdown-menu-content-available-height) min-w-44 overflow-y-auto p-1")}>{children}</DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export const MenuItem = ({ className, danger, ...props }: ComponentProps<typeof DropdownMenu.Item> & { danger?: boolean }) => (
  <DropdownMenu.Item className={cn("flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-ui outline-none data-[highlighted]:bg-hover max-md:py-2.5 [&_svg]:size-4 [&_svg]:text-ink-3", danger && "text-danger [&_svg]:text-danger", className)} {...props} />
);

export const MenuSeparator = () => <DropdownMenu.Separator className="my-1 h-px bg-line" />;

export function Popover({ trigger, children, open, onOpenChange, className }: { trigger: ReactNode; children: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void; className?: string }) {
  return (
    <P.Root open={open} onOpenChange={onOpenChange}>
      <P.Trigger asChild>{trigger}</P.Trigger>
      <P.Portal><P.Content align="end" sideOffset={4} collisionPadding={12} className={cn(panel, "w-72", className)}>{children}</P.Content></P.Portal>
    </P.Root>
  );
}
