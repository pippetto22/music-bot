import { SearchX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/display";

export default function NotFound() {
  return <EmptyState page icon={SearchX} title="Nothing here" action={<Button asChild><Link href="/">Go to Command Center</Link></Button>}>This item was deleted, or the address is wrong.</EmptyState>;
}
