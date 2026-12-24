import type { CookieOptions } from "@supabase/ssr";

/** The session cookie is httpOnly: no script in the page can read it. */
export const sessionCookie: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production" && !process.env.SITE_URL?.startsWith("http://"),
  path: "/",
};
