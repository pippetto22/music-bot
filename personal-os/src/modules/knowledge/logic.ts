const LINK = /\[\[([^[\]\n]{1,300})\]\]/g;

/** Applies a change to text, leaving code blocks and inline code alone. */
const outsideCode = (markdown: string, change: (text: string) => string) =>
  markdown.split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/).map((part, i) => (i % 2 ? part : change(part))).join("");

export function linkedTitles(markdown: string): string[] {
  const titles = new Set<string>();
  outsideCode(markdown, (text) => {
    for (const m of text.matchAll(LINK)) titles.add(m[1]!.trim());
    return text;
  });
  return [...titles];
}

/** Turns [[Title]] into a normal link. Titles that do not exist yet link to creating them. */
export function resolveWikiLinks(markdown: string, idByTitle: Map<string, string>): string {
  return outsideCode(markdown, (text) =>
    text.replace(LINK, (_, raw: string) => {
      const title = raw.trim();
      const id = idByTitle.get(title.toLowerCase());
      const label = title.replace(/[\\[\]*_`]/g, "\\$&");
      return id ? `[${label}](/knowledge/${id})` : `[${label} +](/knowledge?new=1&title=${encodeURIComponent(title).replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"))})`;
    }),
  );
}

/** A readable one-paragraph preview of Markdown. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, "") // table rules
    .replace(/^\s*(?:#{1,6}|>|[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/gm, "")
    .replace(/!?\[([^[\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[\[|\]\]|[*`|]/g, "")
    .replace(/\s+/g, " ").trim();
}
