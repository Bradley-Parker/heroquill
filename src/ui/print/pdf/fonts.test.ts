import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFDocument } from "pdf-lib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { embedFaces, unwritable } from "./fonts";
import type { FaceKey } from "./ops";

/** The font files, read from the disk where the app would download them. */
function serveFiles() {
  vi.stubGlobal("fetch", async (url: string) => {
    // "/app/node_modules/...", "/app/src/...": the app's base, then the path in the project.
    const path = decodeURIComponent(url.split("?")[0] ?? "").replace(/^\/app\//, "/");
    return new Response(readFileSync(resolve(`.${path}`)));
  });
}

const codes = (text: string) => new Set([...text].map((ch) => ch.codePointAt(0) ?? 0));

describe("embedFaces", () => {
  beforeEach(serveFiles);
  afterEach(() => vi.unstubAllGlobals());

  it("embeds only the Latin part for an English sheet", async () => {
    const doc = await PDFDocument.create();
    const faces = await embedFaces(doc, new Map([["text-400" as FaceKey, codes("Longsword +1")]]));
    expect(faces.get("text-400")).toHaveLength(1);
  });

  it("writes Cyrillic, Greek and Vietnamese, also mixed with Latin in one font", async () => {
    const value = "Меч +1, Ωμέγα, Tiếng Việt, Ґанок";
    const doc = await PDFDocument.create();
    const faces = await embedFaces(
      doc,
      new Map<FaceKey, Set<number>>([
        ["text-400", codes(value)],
        ["text-400-italic", codes(value)],
        ["display-700", codes("Олег")],
      ]),
    );
    for (const key of ["text-400", "text-400-italic", "display-700"] as FaceKey[]) {
      const parts = faces.get(key) ?? [];
      expect(unwritable(value, parts)).toEqual([]);
    }
    // A field takes the first part with every character: the whole Garamond writes the mixed value.
    const parts = faces.get("text-400") ?? [];
    const whole = parts.find((part) => [...codes(value)].every((cp) => part.has(cp)));
    expect(whole).toBeDefined();
    expect(whole?.font.widthOfTextAtSize(value, 10)).toBeGreaterThan(0);
    // Cyrillic needs no Latin-extended part: it is not embedded for nothing.
    expect(faces.get("display-700")).toHaveLength(2);
    const page = doc.addPage();
    page.drawText(value, { font: whole?.font, size: 10 });
    expect((await doc.save()).length).toBeGreaterThan(0);
  });

  it("tells which letters no font has", async () => {
    const doc = await PDFDocument.create();
    const text = "Name: 山田 太郎­";
    const faces = await embedFaces(doc, new Map([["text-400" as FaceKey, codes(text)]]));
    expect(unwritable(text, faces.get("text-400") ?? [])).toEqual(["山", "田", "太", "郎"]);
  });
});
