import cinzel600 from "@fontsource/cinzel/files/cinzel-latin-600-normal.woff?url";
import cinzel700 from "@fontsource/cinzel/files/cinzel-latin-700-normal.woff?url";
import cinzel600x from "@fontsource/cinzel/files/cinzel-latin-ext-600-normal.woff?url";
import cinzel700x from "@fontsource/cinzel/files/cinzel-latin-ext-700-normal.woff?url";
import garamond400i from "@fontsource/eb-garamond/files/eb-garamond-latin-400-italic.woff?url";
import garamond400 from "@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff?url";
import garamond600 from "@fontsource/eb-garamond/files/eb-garamond-latin-600-normal.woff?url";
import garamond400ix from "@fontsource/eb-garamond/files/eb-garamond-latin-ext-400-italic.woff?url";
import garamond400x from "@fontsource/eb-garamond/files/eb-garamond-latin-ext-400-normal.woff?url";
import garamond600x from "@fontsource/eb-garamond/files/eb-garamond-latin-ext-600-normal.woff?url";
import fontkit from "@pdf-lib/fontkit";
import type { PDFDocument, PDFFont } from "pdf-lib";
import type { PdfScript } from "../../../app/printSettings.logic";
import garamondAll400i from "./fonts/eb-garamond-400-italic.woff?url";
import garamondAll400 from "./fonts/eb-garamond-400-normal.woff?url";
import garamondAll600 from "./fonts/eb-garamond-600-normal.woff?url";
import type { FaceKey } from "./ops";
import { woffToSfnt } from "./woff";

/**
 * The faces of the sheet, the same files the app shows (as WOFF, the older form the style sheets
 * offer too): each comes in parts, the Latin letters, the rest of the European ones, and a whole EB
 * Garamond with Cyrillic, Greek and Vietnamese too (made by `scripts/pdf-fonts.py`; Cinzel has no
 * such letters, so the titles fall back to it like the browser does). A character is drawn with the
 * first part that has it.
 */
const FILES: Record<FaceKey, [latin: string, extended: string, all: string]> = {
  "display-600": [cinzel600, cinzel600x, garamondAll600],
  "display-700": [cinzel700, cinzel700x, garamondAll600],
  "text-400": [garamond400, garamond400x, garamondAll400],
  "text-400-italic": [garamond400i, garamond400ix, garamondAll400i],
  "text-600": [garamond600, garamond600x, garamondAll600],
};

/** One part of a face: the font in the PDF and what the browser needs to place its letters. */
export interface FacePart {
  font: PDFFont;
  has(codePoint: number): boolean;
  /** Ascent and descent of the font for a size of 1. */
  ascent: number;
  descent: number;
}

export type Faces = Map<FaceKey, FacePart[]>;

interface FontkitFont {
  ascent: number;
  descent: number;
  unitsPerEm: number;
  hasGlyphForCodePoint(codePoint: number): boolean;
}

const fonts = new Map<string, Promise<Uint8Array>>();

/** A font file as a plain OpenType font, which a PDF can hold (a WOFF file cannot be embedded as it is). */
function load(url: string): Promise<Uint8Array> {
  let pending = fonts.get(url);
  if (!pending) {
    pending = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`Font ${url}: ${response.status}`);
      return woffToSfnt(new Uint8Array(await response.arrayBuffer()));
    });
    fonts.set(url, pending);
    // A failed download is tried again next time.
    pending.catch(() => fonts.delete(url));
  }
  return pending;
}

const parsed = new Map<string, Promise<FontkitFont>>();

/** What a font file holds, read once. */
function metricsOf(url: string): Promise<FontkitFont> {
  let pending = parsed.get(url);
  if (!pending) {
    pending = load(url).then((data) => fontkit.create(data) as unknown as FontkitFont);
    parsed.set(url, pending);
    pending.catch(() => parsed.delete(url));
  }
  return pending;
}

async function embedPart(doc: PDFDocument, url: string): Promise<FacePart> {
  const data = await load(url);
  const metrics = await metricsOf(url);
  // Whole, not cut down to the letters on the pages, so that a person can type any letter in a field.
  // No ligatures: the PDF readers spaced the letters after a ligature too wide.
  const font = await doc.embedFont(data, {
    subset: false,
    features: { liga: false, clig: false, dlig: false },
  });
  return {
    font,
    has: (cp) => metrics.hasGlyphForCodePoint(cp),
    ascent: metrics.ascent / metrics.unitsPerEm,
    descent: metrics.descent / metrics.unitsPerEm,
  };
}

/** The fonts the person can add for Japanese, Chinese and Korean (`scripts/pdf-fonts.py --cjk`). */
const CJK_FILES: Record<PdfScript, string> = {
  ja: "noto-serif-jp.woff",
  "zh-hans": "noto-serif-sc.woff",
  "zh-hant": "noto-serif-tc.woff",
  ko: "noto-serif-kr.woff",
};

/** Where a language's font is: downloaded only when it is wanted, then kept by the service worker. */
export const cjkUrl = (script: PdfScript) =>
  `${import.meta.env.BASE_URL}pdf-fonts/${CJK_FILES[script]}`;

export interface EmbeddedFaces {
  faces: Faces;
  /** The fonts of the languages asked for, in that order; every face falls back to them too. */
  extra: FacePart[];
}

/**
 * Embeds the faces the pages use, given the characters each one writes: the Latin part always, each
 * other part only when a character needs it, and the fonts of the languages asked for. A font that
 * several faces share is embedded once.
 */
export async function embedFaces(
  doc: PDFDocument,
  needs: Map<FaceKey, Set<number>>,
  scripts: readonly PdfScript[] = [],
): Promise<EmbeddedFaces> {
  doc.registerFontkit(fontkit);
  const embedded = new Map<string, Promise<FacePart>>();
  const once = (url: string) => {
    let part = embedded.get(url);
    if (!part) {
      part = embedPart(doc, url);
      embedded.set(url, part);
    }
    return part;
  };
  const extra: FacePart[] = [];
  for (const script of scripts) extra.push(await once(cjkUrl(script)));
  const faces: Faces = new Map();
  for (const [key, codePoints] of needs) {
    const [latinUrl, ...more] = FILES[key];
    const parts = [await once(latinUrl)];
    for (const url of more) {
      const missing = [...codePoints].filter((cp) => !parts.some((part) => part.has(cp)));
      if (!missing.length) break;
      // A part is embedded only when it writes one of the missing characters.
      const metrics = await metricsOf(url);
      if (missing.some((cp) => metrics.hasGlyphForCodePoint(cp))) parts.push(await once(url));
    }
    faces.set(key, [...parts, ...extra]);
  }
  return { faces, extra };
}

/**
 * The characters of a text that no part of the face can write (letters of other scripts); spaces and
 * invisible marks such as a soft hyphen do not count.
 */
export function unwritable(text: string, parts: FacePart[]): string[] {
  return [...text].filter(
    (ch) => !/[\p{C}\p{Z}]/u.test(ch) && !parts.some((part) => part.has(ch.codePointAt(0) ?? 0)),
  );
}
