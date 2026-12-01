import { useState } from "preact/hooks";
import { language } from "../../app/language";
import type { PdfScript, PrintOutput } from "../../app/printSettings";
import { printSettings } from "../../app/printSettings";
import { ui } from "../../i18n/ui";
import { printedCharacter } from "./printSource";

/** A name for the file: the character's, in plain letters, or "blank sheet". */
function fileName(name: string): string {
  const plain = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return `${plain || "character-sheet"}.pdf`;
}

/**
 * The one button of the print screen: the browser's print window, or the PDF with fields made from
 * the pages on screen and handed over as a file (the writer and its fonts are loaded only then).
 */
export function PrintAction({
  output,
  scripts,
  disabled,
  detail,
}: {
  output: PrintOutput;
  /** The languages whose fonts go in the PDF. */
  scripts: PdfScript[];
  disabled: boolean;
  /** What the button will make: the pages, and the fonts to download. */
  detail: string;
}) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  // Letters of the last PDF that its fonts could not write (Arabic, rare Chinese characters...).
  const [missing, setMissing] = useState<string[]>([]);

  const makePdf = async () => {
    const paper = document.getElementById("print-paper");
    if (!paper) return;
    setState("busy");
    setMissing([]);
    try {
      const { writePdf } = await import("./pdf/writePdf");
      const settings = printSettings.value;
      const name = settings.blank ? ui("print.blankSheet") : printedCharacter.value.name;
      const { bytes, missing } = await writePdf(paper, {
        paper: settings.paper,
        title: name || ui("sheet.unnamed"),
        lang: language.value,
        scripts,
      });
      const url = URL.createObjectURL(
        new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName(name);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setMissing(missing);
      setState("idle");
    } catch (error) {
      console.error("Making the PDF failed", error);
      setState("failed");
    }
  };

  const busy = state === "busy";
  return (
    <div class="print-go">
      <button
        type="button"
        class="primary"
        disabled={disabled || busy}
        aria-describedby="print-go-detail"
        onClick={output === "pdf" ? makePdf : () => window.print()}
      >
        {busy ? ui("print.pdfBusy") : ui(output === "pdf" ? "print.go.pdf" : "print.go.print")}
      </button>
      <p class="print-go-detail" id="print-go-detail">
        {detail}
      </p>
      {state === "failed" && (
        <p class="print-error" role="alert">
          {ui("print.pdfFailed")}
        </p>
      )}
      {missing.length > 0 && output === "pdf" && (
        <p class="print-error" role="alert">
          {ui("print.pdfMissing", { letters: missing.slice(0, 12).join(" ") })}
        </p>
      )}
    </div>
  );
}
