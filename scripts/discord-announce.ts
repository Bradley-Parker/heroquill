/**
 * Announces a new version on Discord, from the changelog of `src/content/news.ts`.
 *
 *   npx tsx scripts/discord-announce.ts v1.44.0          # sends it (needs DISCORD_WEBHOOK_URL)
 *   npx tsx scripts/discord-announce.ts v1.44.0 --dry    # prints the message, sends nothing
 *
 * The language of the notes is `DISCORD_LANG` (default `it`, the language of the server). The
 * workflow `deploy.yml` runs it after the site is deployed, on a tag `vA.B.C`.
 */
import { fileURLToPath } from "node:url";
import { CHANGELOG, type ChangelogEntry, type NoteKind, newsPath, pick } from "../src/content/news";

const SITE = "https://heroquill.app";
/** Discord: 4096 characters in the description of an embed. */
const MAX_DESCRIPTION = 4000;

const HEADINGS: Record<"it" | "en", Record<NoteKind | "other", string>> = {
  it: { feature: "Funzionalità", improvement: "Miglioramenti", fix: "Correzioni", other: "Novità" },
  en: { feature: "Features", improvement: "Improvements", fix: "Fixes", other: "Changes" },
};
const READ_MORE: Record<"it" | "en", string> = {
  it: "Tutte le novità",
  en: "Everything that changed",
};
const RELEASED: Record<"it" | "en", string> = { it: "Rilasciato il", en: "Released" };
const IS_OUT: Record<"it" | "en", string> = { it: "è uscito.", en: "is out." };
const ORDER: (NoteKind | "other")[] = ["feature", "improvement", "fix", "other"];

/** `v1.44.0` or `1.44.0` -> `1.44.0`; null when it is not a version. */
export function versionOfTag(tag: string): string | null {
  const m = /^v?(\d+\.\d+\.\d+)$/.exec(tag.trim());
  return m?.[1] ?? null;
}

/** The entry of the changelog for a version; the changelog writes `1.44` as `1.44.0` or `1.44`. */
export function findEntry(version: string, entries: ChangelogEntry[] = CHANGELOG) {
  const short = version.endsWith(".0") ? version.slice(0, -2) : version;
  return entries.find((e) => e.version === version || e.version === short);
}

export interface DiscordEmbed {
  title: string;
  url: string;
  description: string;
  color: number;
  timestamp?: string;
}

export interface DiscordMessage {
  content: string;
  /** Only the named role may be pinged by this message. */
  allowed_mentions: { parse: never[]; roles?: string[] };
  embeds: DiscordEmbed[];
}

/** The first sentence of a note, cut at a word if it is still long: the rest is on the site. */
export function summary(text: string, max = 230): string {
  const first = text.trim().split(/(?<=[.!?:])\s/)[0] ?? text;
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export function buildMessage(
  entry: ChangelogEntry,
  language = "it",
  roleId?: string,
): DiscordMessage {
  const lang = language === "it" ? "it" : "en";
  const groups = new Map<NoteKind | "other", string[]>();
  for (const note of entry.notes) {
    const kind = note.kind ?? "other";
    const list = groups.get(kind) ?? [];
    list.push(summary(pick(note, language)));
    groups.set(kind, list);
  }
  const link = `${SITE}${newsPath(language)}`;
  const date = new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${entry.date}T12:00:00Z`));
  const head = `${RELEASED[lang]} ${date}. [${READ_MORE[lang]}](${link})\n\n`;
  const sections: string[] = [];
  for (const kind of ORDER) {
    const notes = groups.get(kind);
    if (notes)
      sections.push(`**${HEADINGS[lang][kind]}**\n${notes.map((n) => `• ${n}`).join("\n")}`);
  }
  let body = sections.join("\n\n");
  if (head.length + body.length > MAX_DESCRIPTION) {
    // Too long for Discord: cut at the end of a line and say that there is more.
    const cut = body.slice(0, MAX_DESCRIPTION - head.length - 4);
    body = `${cut.slice(0, Math.max(cut.lastIndexOf("\n"), 0))}\n…`;
  }
  const ping = roleId ? `<@&${roleId}> ` : "";
  return {
    content: `${ping}Heroquill v${entry.version} ${IS_OUT[lang]}`,
    allowed_mentions: roleId ? { parse: [], roles: [roleId] } : { parse: [] },
    embeds: [
      {
        title: `Heroquill v${entry.version}`,
        url: link,
        description: head + body,
        color: 0xd9a21b,
      },
    ],
  };
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const tag = args.find((a) => !a.startsWith("--")) ?? "";
  const version = versionOfTag(tag);
  if (!version) {
    console.error(`Not a version tag: "${tag}" (expected v1.44.0).`);
    return 1;
  }
  const entry = findEntry(version);
  if (!entry) {
    console.error(`No entry for ${version} in the CHANGELOG of src/content/news.ts.`);
    return 1;
  }
  const message = buildMessage(
    entry,
    process.env.DISCORD_LANG || "it",
    process.env.DISCORD_ROLE_ID || undefined,
  );
  if (dry) {
    console.log(JSON.stringify(message, null, 2));
    return 0;
  }
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) {
    console.error("DISCORD_WEBHOOK_URL is not set.");
    return 1;
  }
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(message),
  });
  if (!res.ok) {
    console.error(`Discord answered ${res.status}: ${await res.text()}`);
    return 1;
  }
  console.log(`Announced ${version} on Discord.`);
  return 0;
}

// Run only when started as a script, not when a test imports it.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exit(await main());
}
