"use client";

import { Check } from "lucide-react";
import { Checkbox as C, Switch as S } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Drawn at 18px, but with a larger area that responds to touch. */
export const Checkbox = ({ className, ...props }: ComponentProps<typeof C.Root>) => (
  <C.Root className={cn("relative grid size-4.5 shrink-0 place-items-center rounded-full border-[1.5px] border-ink-3 transition-colors before:absolute before:-inset-2.5 hover:border-ink data-[state=checked]:border-success data-[state=checked]:bg-success", className)} {...props}>
    <C.Indicator><Check className="size-3 text-canvas" strokeWidth={3.5} /></C.Indicator>
  </C.Root>
);

export const Switch = ({ className, ...props }: ComponentProps<typeof S.Root>) => (
  <S.Root className={cn("relative h-5 w-9 shrink-0 rounded-full bg-line-strong transition-colors data-[state=checked]:bg-success", className)} {...props}>
    <S.Thumb className="block size-4 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-4.5" />
  </S.Root>
);
