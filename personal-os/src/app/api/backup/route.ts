import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const MAX_BYTES = 25 * 1024 * 1024;

/** Downloads everything in the account as one JSON file. */
export async function GET() {
  const { today } = await requireUser();
  const { data, error } = await (await createClient()).rpc("export_backup");
  if (error) {
    console.error("Backup failed", error.code, error.message);
    return NextResponse.json({ error: "Could not create the backup." }, { status: 500 });
  }
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="personal-os-${today}.json"`, "Cache-Control": "no-store" },
  });
}

/** Restores a backup file. The database does it in one transaction: all of it, or nothing. */
export async function POST(request: NextRequest) {
  await requireUser();
  // Route handlers have no built-in protection against forged cross-site requests.
  if (request.headers.get("origin") !== new URL(env().SITE_URL).origin) return NextResponse.json({ error: "Request refused." }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return NextResponse.json({ error: "This file is too large." }, { status: 413 });
  let backup: unknown;
  try {
    backup = await request.json();
  } catch {
    return NextResponse.json({ error: "This file is not a Personal OS backup." }, { status: 400 });
  }
  const { data, error } = await (await createClient()).rpc("restore_backup", { backup: backup as never });
  if (error) {
    console.error("Restore failed", error.code, error.message);
    const message = error.code === "22023" ? "This file is not a Personal OS backup."
      : error.code === "42501" ? "This backup belongs to another account in the same database."
      : "The backup could not be restored. Nothing was changed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ restored: Object.values(data as Record<string, number>).reduce((a, b) => a + b, 0) });
}
