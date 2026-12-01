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

export interface PrintActionState {
  output: PrintOutput;
  busy: boolean;
  failed: boolean;
  /** Letters of the last PDF that its fonts could not write (Arabic, rare Chinese characters...). */
  missing: string[];
  run: () => void;
}

/**
 * What the one button of the print screen does: the browser's print window, or the PDF with fields
 * made from the pages on screen and handed over as a file (the writer and its fonts are loaded only
 * then). `scripts` are the languages whose fonts go in the PDF.
 */
export function usePrintAction(output: PrintOutput, scripts: PdfScript[]): PrintActionState {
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

  return {
    output,
    busy: state === "busy",
    failed: state === "failed",
    missing,
    run: output === "pdf" ? () => void makePdf() : () => window.print(),
  };
}

/** The button itself: in the options beside the pages, or in the bar of the tabs on a phone. */
export function PrintButton({
  action,
  disabled,
  describedBy,
}: {
  action: PrintActionState;
  disabled: boolean;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      class="primary print-go-button"
      disabled={disabled || action.busy}
      aria-describedby={describedBy}
      onClick={action.run}
    >
      {action.busy
        ? ui("print.pdfBusy")
        : ui(action.output === "pdf" ? "print.go.pdf" : "print.go.print")}
    </button>
  );
}

/** What went wrong with the last PDF, or what it had to leave out. */
export function PrintMessages({ action }: { action: PrintActionState }) {
  return (
    <>
      {action.failed && (
        <p class="print-error" role="alert">
          {ui("print.pdfFailed")}
        </p>
      )}
      {action.missing.length > 0 && action.output === "pdf" && (
        <p class="print-error" role="alert">
          {ui("print.pdfMissing", { letters: action.missing.slice(0, 12).join(" ") })}
        </p>
      )}
    </>
  );
}
