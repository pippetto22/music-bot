"use client";

import { TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/display";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  return (
    <EmptyState page icon={TriangleAlert} title="This page could not load" action={<Button variant="primary" onClick={() => startTransition(() => { router.refresh(); reset(); })}>Try again</Button>}>
      Your data is safe. Check your connection and try again.{error.digest && ` If it keeps happening, look for ${error.digest} in the server log.`}
    </EmptyState>
  );
}
