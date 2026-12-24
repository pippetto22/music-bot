"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

export function Toaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={resolvedTheme === "light" ? "light" : "dark"}
      position="bottom-right"
      mobileOffset={{ bottom: "5rem" }}
      toastOptions={{ style: { background: "var(--raised)", borderColor: "var(--line-strong)", color: "var(--ink)", fontFamily: "var(--font-geist-sans)" } }}
    />
  );
}
