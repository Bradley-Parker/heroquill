import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFDict, PDFDocument, PDFName, PDFTextField } from "pdf-lib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Op, TextOp } from "./ops";
import { renderPages } from "./render";

beforeEach(() =>
  vi.stubGlobal("fetch", async (url: string) => {
    const path = decodeURIComponent(url.split("?")[0] ?? "")
      .replace(/^\/app\/pdf-fonts\//, "/public/pdf-fonts/")
      .replace(/^\/app\//, "/");
    return new Response(readFileSync(resolve(`.${path}`)));
  }),
);
afterEach(() => vi.unstubAllGlobals());

const ink = { r: 0, g: 0, b: 0 };
const word = (text: string, x: number): TextOp => ({
  t: "text",
  text,
  box: { x, y: 10, w: text.length * 6, h: 14 },
  face: "text-400",
  size: 12,
  color: ink,
  spacing: 0,
});
const field = (value: string): Op => ({
  t: "field",
  kind: "text",
  box: { x: 0, y: 10, w: 300, h: 14 },
  value,
  face: "text-400",
  size: 12,
  color: ink,
  align: "left",
  multiline: false,
  fit: false,
  words: value.split(" ").map((each, i) => word(each, i * 60)),
});
const PAPER = { width: 595, height: 842, margin: 34 };

/** The font a reader writes a changed value in: the name in the field's default appearance. */
const typingFont = (doc: PDFDocument, name: string) => {
  const da = doc.getForm().getTextField(name).acroField.getDefaultAppearance() ?? "";
  return /\/(\S+) [\d.]+ Tf/.exec(da)?.[1];
};

describe("renderPages", () => {
  it("lets the person type in the language added, in every field, and lists the fonts in the form", async () => {
    const doc = await PDFDocument.create();
    const missing = await renderPages(
      doc,
      [[field("Aria Nightbloom"), field("山田 アリア +1"), field("")]],
      PAPER,
      ["ja"],
    );
    expect(missing).toEqual([]);
    const fields = doc.getForm().getFields();
    expect(fields).toHaveLength(3);
    expect(fields.every((each) => each instanceof PDFTextField)).toBe(true);
    const names = fields.map((each) => typingFont(doc, each.getName()));
    // The same font everywhere: the Japanese one, which has Latin letters too.
    expect(new Set(names).size).toBe(1);
    const dr = doc.getForm().acroForm.dict.lookup(PDFName.of("DR"), PDFDict);
    const fonts = dr.lookup(PDFName.of("Font"), PDFDict);
    expect(fonts.has(PDFName.of(names[0] ?? ""))).toBe(true);
    // The Latin value still shows in the sheet's Garamond, which the form lists as well.
    expect(fonts.keys().length).toBeGreaterThan(1);
    expect((await doc.save({ updateFieldAppearances: false })).length).toBeGreaterThan(0);
  });

  it("keeps each field in its own font when no language is added, and says what is missing", async () => {
    const doc = await PDFDocument.create();
    const missing = await renderPages(doc, [[field("Aria"), field("山田")]], PAPER);
    expect(missing).toEqual(["山", "田"]);
    const [latin] = doc.getForm().getFields();
    expect(typingFont(doc, latin?.getName() ?? "")).toMatch(/Garamond/);
  });
});
