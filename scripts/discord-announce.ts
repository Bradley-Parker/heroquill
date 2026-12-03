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
  embeds: DiscordEmbed[];
}

export function buildMessage(entry: ChangelogEntry, language = "it"): DiscordMessage {
  const lang = language === "it" ? "it" : "en";
  const groups = new Map<NoteKind | "other", string[]>();
  for (const note of entry.notes) {
    const kind = note.kind ?? "other";
    const list = groups.get(kind) ?? [];
    list.push(pick(note, language).trim());
    groups.set(kind, list);
  }
  const link = `${SITE}${newsPath(language)}`;
  const footer = `\n[${READ_MORE[lang]}](${link})`;
  const sections: string[] = [];
  for (const kind of ORDER) {
    const notes = groups.get(kind);
    if (notes)
      sections.push(`**${HEADINGS[lang][kind]}**\n${notes.map((n) => `• ${n}`).join("\n")}`);
  }
  let description = sections.join("\n\n");
  if (description.length + footer.length > MAX_DESCRIPTION) {
    // Too long for Discord: cut at the end of a line and say that there is more.
    const room = MAX_DESCRIPTION - footer.length - 4;
    const cut = description.slice(0, room);
    description = `${cut.slice(0, Math.max(cut.lastIndexOf("\n"), 0))}\n…`;
  }
  return {
    embeds: [
      {
        title: `Heroquill ${entry.version}`,
        url: link,
        description: description + footer,
        color: 0x8b2f2f,
        timestamp: `${entry.date}T12:00:00.000Z`,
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
  const message = buildMessage(entry, process.env.DISCORD_LANG || "it");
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
