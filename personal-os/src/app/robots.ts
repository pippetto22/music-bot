import type { MetadataRoute } from "next";

/** Only a published portfolio may be indexed. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/p/", disallow: "/" } };
}
