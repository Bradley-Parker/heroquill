import { describe, expect, it } from "vitest";
import { CHANGELOG } from "../src/content/news";
import {
  type DiscordEmbed,
  buildMessage,
  findEntry,
  summary,
  versionOfTag,
} from "./discord-announce";

describe("discord announcement", () => {
  it("reads a version from a tag", () => {
    expect(versionOfTag("v1.44.0")).toBe("1.44.0");
    expect(versionOfTag("1.43.3")).toBe("1.43.3");
    expect(versionOfTag("main")).toBeNull();
    expect(versionOfTag("v1.44")).toBeNull();
  });

  it("finds the entry of the latest version", () => {
    expect(findEntry(CHANGELOG[0]?.version ?? "")?.version).toBe(CHANGELOG[0]?.version ?? "");
    expect(findEntry("0.0.1")).toBeUndefined();
  });

  it("finds an entry written as 1.44 for the tag 1.44.0", () => {
    const entries = [{ version: "1.44", date: "2026-12-10", notes: [{ en: "x" }] }];
    expect(findEntry("1.44.0", entries)?.version).toBe("1.44");
  });

  it("groups notes by kind and keeps the message within Discord's limit", () => {
    const long = "word ".repeat(300);
    const entry = {
      version: "9.9.9",
      date: "2026-12-10",
      notes: [
        { kind: "fix" as const, en: long, it: long },
        { kind: "feature" as const, en: long, it: long },
        { kind: "feature" as const, en: long, it: long },
        { kind: "improvement" as const, en: long, it: long },
        { kind: "improvement" as const, en: long, it: long },
      ],
    };
    const embed = buildMessage(entry, "it").embeds[0] as DiscordEmbed;
    expect(embed.title).toBe("Heroquill v9.9.9");
    expect(embed.description.length).toBeLessThanOrEqual(4096);
    expect(embed.description.indexOf("Funzionalità")).toBeLessThan(
      embed.description.indexOf("Miglioramenti"),
    );
    expect(embed.description).toContain("/it/novita/");
    expect(embed.description).toContain("Rilasciato il 10 dicembre 2026");
  });

  it("keeps the first sentence of a note and pings only the given role", () => {
    expect(summary("Prima frase. Seconda frase.")).toBe("Prima frase.");
    expect(summary(`${"parola ".repeat(80)}fine`).length).toBeLessThanOrEqual(231);
    const entry = { version: "1.0.0", date: "2026-12-10", notes: [{ en: "Hi." }] };
    const withRole = buildMessage(entry, "it", "123");
    expect(withRole.content).toBe("<@&123> Heroquill v1.0.0 è uscito.");
    expect(withRole.allowed_mentions.roles).toEqual(["123"]);
    expect(buildMessage(entry, "it").content).toBe("Heroquill v1.0.0 è uscito.");
  });

  it("falls back to English for a language without notes", () => {
    const entry = {
      version: "1.0.0",
      date: "2026-12-10",
      notes: [{ kind: "fix" as const, en: "Fixed." }],
    };
    const embed = buildMessage(entry, "fr").embeds[0] as DiscordEmbed;
    expect(embed.description).toContain("Fixed.");
  });
});
