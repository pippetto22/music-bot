import { gunzipSync } from "node:zlib";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const MB = 1024 * 1024;
/** Limits for a restore: as sent (compressed), and once unpacked. */
const MAX_SENT = 10 * MB, MAX_UNPACKED = 100 * MB;

/** Downloads everything in the account as one JSON file. */
export async function GET() {
  const { today } = await requireUser();
  const { data, error } = await (await createClient()).rpc("export_backup");
  if (error) {
    console.error("Backup failed", error.code, error.message);
    return NextResponse.json({ error: "Could not create the backup." }, { status: 500 });
  }
  // Streamed, because hosts such as Vercel limit the size of responses that are not.
  const file = new Blob([JSON.stringify(data)]).stream();
  return new NextResponse(file, {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="personal-os-${today}.json"`, "Cache-Control": "no-store" },
  });
}

/** Restores a backup file, sent gzipped. The database does it in one transaction: all of it, or nothing. */
export async function POST(request: NextRequest) {
  await requireUser();
  // Route handlers have no built-in protection against forged cross-site requests.
  if (request.headers.get("origin") !== new URL(env().SITE_URL).origin) return NextResponse.json({ error: "Request refused." }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_SENT) return NextResponse.json({ error: "This file is too large." }, { status: 413 });
  let backup: unknown;
  try {
    const sent = Buffer.from(await request.arrayBuffer());
    if (sent.length > MAX_SENT) return NextResponse.json({ error: "This file is too large." }, { status: 413 });
    backup = JSON.parse(gunzipSync(sent, { maxOutputLength: MAX_UNPACKED }).toString("utf8"));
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
