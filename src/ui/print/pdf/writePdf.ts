import { PDFDocument } from "pdf-lib";
import type { PdfScript } from "../../../app/printSettings.logic";
import type { Op } from "./ops";
import { readPage } from "./read";
import { type Paper, renderPages } from "./render";

/** Millimetres to points. */
const MM = 72 / 25.4;

const PAPERS: Record<"a4" | "letter", Paper> = {
  a4: { width: 210 * MM, height: 297 * MM, margin: 12 * MM },
  letter: { width: 8.5 * 72, height: 11 * 72, margin: 12 * MM },
};

/**
 * The pages as the browser lays them out at their real size. The preview may be drawn smaller (a
 * `transform` on the paper, see `PaperPreview`): it is taken off while the pages are read and put
 * back at once, in the same task, so nothing is painted in between.
 */
function readPages(paperElement: HTMLElement, lang: string): Op[][] {
  const scaled = paperElement.style.transform;
  paperElement.style.transform = "none";
  try {
    return [...paperElement.querySelectorAll<HTMLElement>(":scope > .p-page")]
      .filter((page) => page.getBoundingClientRect().height > 0)
      .map((page) => readPage(page, lang));
  } finally {
    paperElement.style.transform = scaled;
  }
}

/**
 * A PDF of the print pages as they are on screen: the same layout, vector lines and real text, with
 * the values of the sheet as form fields that any PDF reader lets the person change. Each `.p-page`
 * of the paper is one sheet (the pages are laid out by the app, see `FlowPages`). `scripts` adds
 * the fonts of those languages. `missing` holds the characters the PDF's fonts cannot write, left
 * out of it.
 */
export async function writePdf(
  paperElement: HTMLElement,
  options: { paper: "a4" | "letter"; title: string; lang: string; scripts?: readonly PdfScript[] },
): Promise<{ bytes: Uint8Array; missing: string[] }> {
  await document.fonts?.ready;
  const ops = readPages(paperElement, options.lang);
  const doc = await PDFDocument.create();
  doc.setTitle(options.title);
  doc.setCreator("Heroquill (heroquill.app)");
  doc.setProducer("Heroquill");
  doc.setLanguage(options.lang);
  const missing = await renderPages(doc, ops, PAPERS[options.paper], options.scripts);
  // The fields already have their appearance in the sheet's fonts; letting pdf-lib redo it would use Helvetica.
  return { bytes: await doc.save({ updateFieldAppearances: false }), missing };
}
