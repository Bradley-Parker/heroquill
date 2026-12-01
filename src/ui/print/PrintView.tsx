import type { ComponentChildren } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { language } from "../../app/language";
import {
  type Paper,
  type PdfScript,
  type PrintOutput,
  type PrintSettings,
  printSettings,
  updatePrintSettings,
} from "../../app/printSettings";
import { PDF_SCRIPTS } from "../../app/printSettings.logic";
import { content, printSheet } from "../../app/store";
import { guidePath } from "../../content/links";
import { type UiKey, ui } from "../../i18n/ui";
import { collectSpellRows } from "../spellRows";
import { Cards } from "./CardsGroup";
import { FeatureText } from "./FeatureText";
import { FrontMore } from "./FrontMore";
import { FrontPage } from "./FrontPage";
import { FrontPage2024 } from "./FrontPage2024";
import { PrintButton, PrintMessages, usePrintAction } from "./PrintAction";
import { PrintPreview, pagesText, usePrintedPages } from "./PrintPreview";
import { SpellPages } from "./SpellPages";
import { StoryPage } from "./StoryPage";
import { PagePart, type PagePartKey } from "./pagePart";
import { SCRIPT_MB, scriptsIn } from "./pdf/scripts";
import { printedCharacter } from "./printSource";

const PAGE_SIZE: Record<Paper, string> = { a4: "A4", letter: "letter" };

/** The name of each language in the language of the app: "Japanese", "giapponese"... */
const SCRIPT_TAG: Record<PdfScript, string> = {
  ja: "ja",
  "zh-hans": "zh-Hans",
  "zh-hant": "zh-Hant",
  ko: "ko",
};

function scriptName(script: PdfScript): string {
  const name =
    new Intl.DisplayNames([language.value], { type: "language" }).of(SCRIPT_TAG[script]) ?? script;
  return name.charAt(0).toLocaleUpperCase(language.value) + name.slice(1);
}

const megabytes = (mb: number) =>
  new Intl.NumberFormat(language.value, { maximumFractionDigits: 1 }).format(mb);

type FlagKey = {
  [K in keyof PrintSettings]: PrintSettings[K] extends boolean ? K : never;
}[keyof PrintSettings];

/** A choice of the print screen, with how many pages it adds to what is printed. */
function Option({
  flag,
  label,
  pages,
  children,
}: {
  flag: FlagKey;
  label: UiKey;
  /** How many pages it adds now; nothing when it is off. */
  pages?: number | undefined;
  /** More choices that belong to it, shown when it is on. */
  children?: ComponentChildren;
}) {
  const on = printSettings.value[flag];
  return (
    <li class="print-option">
      <label>
        <input
          type="checkbox"
          checked={on}
          onChange={(e) => updatePrintSettings({ [flag]: e.currentTarget.checked })}
        />
        <span>{ui(label)}</span>
        {on && pages !== undefined && pages > 0 && <span class="print-count">{pages}</span>}
      </label>
      {on && children}
    </li>
  );
}

/** Two or three choices side by side, one of them in force. */
function Segmented<T extends string>({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: T;
  options: { value: T; text: string }[];
  onPick: (value: T) => void;
}) {
  return (
    <fieldset class="print-seg">
      <legend class="sr-only">{label}</legend>
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          class={option.value === value ? "on" : undefined}
          aria-pressed={option.value === value}
          onClick={() => onPick(option.value)}
        >
          {option.text}
        </button>
      ))}
    </fieldset>
  );
}

/** One way to have the pages: a card to pick, with what it does and what belongs to it. */
function OutputCard({
  value,
  title,
  hint,
  children,
}: {
  value: PrintOutput;
  title: UiKey;
  hint: UiKey;
  children?: ComponentChildren;
}) {
  const on = printSettings.value.output === value;
  return (
    <div class={`print-output${on ? " on" : ""}`}>
      <label>
        <input
          type="radio"
          name="print-output"
          checked={on}
          onChange={() => updatePrintSettings({ output: value })}
        />
        <span class="print-output-text">
          <b>{ui(title)}</b>
          <span>{ui(hint)}</span>
        </span>
      </label>
      {on && children}
    </div>
  );
}

/** The fonts the fillable PDF can add: the ones the sheet needs are on and stay on. */
function ScriptFonts({ needed }: { needed: PdfScript[] }) {
  const chosen = printSettings.value.pdfScripts;
  return (
    <fieldset class="print-fonts">
      <legend>{ui("print.fonts")}</legend>
      <ul>
        {PDF_SCRIPTS.map((script) => {
          const need = needed.includes(script);
          return (
            <li key={script}>
              <label>
                <input
                  type="checkbox"
                  checked={need || chosen.includes(script)}
                  disabled={need}
                  onChange={(e) =>
                    updatePrintSettings({
                      pdfScripts: e.currentTarget.checked
                        ? [...chosen, script]
                        : chosen.filter((each) => each !== script),
                    })
                  }
                />
                <span>{scriptName(script)}</span>
                <span class="print-font-size">
                  {need
                    ? ui("print.fontNeeded")
                    : ui("print.fontSize", { mb: megabytes(SCRIPT_MB[script]) })}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <p class="print-note">{ui("print.fontsHint")}</p>
    </fieldset>
  );
}

/** Narrower than this, the options and the pages are two tabs (the same width as in print.css). */
const NARROW = "(max-width: 59.99rem)";

function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => matchMedia(NARROW).matches);
  useEffect(() => {
    const query = matchMedia(NARROW);
    // A printed page is narrower than that too: changing the screen while the browser prints made the
    // front page measure itself again in the middle of it, and its last lines went to a second sheet.
    const printing = matchMedia("print");
    const change = () => {
      if (!printing.matches) setNarrow(query.matches);
    };
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return narrow;
}

type PrintTab = "options" | "preview";
const TAB_KEY = "print-tab";

function savedTab(): PrintTab {
  try {
    return localStorage.getItem(TAB_KEY) === "preview" ? "preview" : "options";
  } catch {
    return "options";
  }
}

/**
 * The print screen: what to print and how on one side, the pages as they will come out on the other;
 * on a phone they are two tabs, with the button in their bar. The pages are what the browser prints
 * and what the PDF reads.
 */
export function PrintView() {
  const settings = printSettings.value;
  const c = content.value;
  const s = printSheet.value;
  const paper = useRef<HTMLDivElement>(null);
  const pages = usePrintedPages(paper);
  const isCaster = Boolean(s?.spellcasting);
  const hasSpells = Boolean(c && s && collectSpellRows(c, s).length > 0);
  const count = (part: PagePartKey) => pages.filter((page) => page.part === part).length;

  // The languages the sheet is written in that need a font of their own in the PDF.
  const [needed, setNeeded] = useState<PdfScript[]>([]);
  useLayoutEffect(() => {
    const found = scriptsIn(paper.current?.textContent ?? "", navigator.languages ?? []);
    setNeeded((old) => (old.join() === found.join() ? old : found));
  });
  const scripts = [
    ...needed,
    ...PDF_SCRIPTS.filter((each) => settings.pdfScripts.includes(each) && !needed.includes(each)),
  ];
  const action = usePrintAction(settings.output, scripts);
  const narrow = useNarrow();
  const [view, setView] = useState<PrintTab>(savedTab);
  const showView = (next: PrintTab) => {
    setView(next);
    try {
      localStorage.setItem(TAB_KEY, next);
    } catch {
      // Private windows may refuse storage: the tab is just not remembered.
    }
    // The new tab from its top, below the bar of the tabs.
    const top = document.querySelector(".print-root")?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollBy({ top });
  };
  const pdf = settings.output === "pdf";
  const fontsMb = scripts.reduce((sum, each) => sum + SCRIPT_MB[each], 0);
  const detail = [
    pagesText(pages.length),
    ...(pdf && scripts.length > 0 ? [ui("print.fontsAdded", { mb: megabytes(fontsMb) })] : []),
  ].join(" · ");

  return (
    <div class={`print-root paper-${settings.paper}${settings.lowInk ? " low-ink" : ""}`}>
      {/* Paper size and margins for the real print job; the preview mimics them. */}
      <style>{`@page { size: ${PAGE_SIZE[settings.paper]}; margin: 12mm; }`}</style>

      {narrow && (
        <div class="print-tabs no-print">
          <div role="tablist" aria-label={ui("print.title")}>
            {(["options", "preview"] as const).map((each) => (
              <button
                type="button"
                role="tab"
                key={each}
                id={`print-tab-${each}`}
                aria-selected={view === each}
                aria-controls={each === "options" ? "print-panel" : "print-preview"}
                class={view === each ? "on" : undefined}
                onClick={() => showView(each)}
              >
                {ui(each === "options" ? "print.tab.options" : "print.tab.preview")}
                {each === "preview" && pages.length > 0 && (
                  <span class="print-count">{pages.length}</span>
                )}
              </button>
            ))}
          </div>
          <PrintButton action={action} disabled={pages.length === 0} />
        </div>
      )}
      {narrow && <PrintMessages action={action} />}

      <div class="print-layout" data-view={narrow ? view : undefined}>
        <aside
          class="card print-panel no-print"
          id="print-panel"
          role={narrow ? "tabpanel" : undefined}
          aria-labelledby={narrow ? "print-tab-options" : undefined}
        >
          <h2>{ui("print.title")}</h2>

          <section class="print-section">
            <h3>{ui("print.group.what")}</h3>
            <Segmented
              label={ui("print.group.what")}
              value={settings.blank ? "blank" : "character"}
              options={[
                { value: "character", text: ui("print.thisCharacter") },
                { value: "blank", text: ui("print.blankSheet") },
              ]}
              onPick={(value) => updatePrintSettings({ blank: value === "blank" })}
            />
            {settings.blank && (
              <p class="print-note">
                {ui("print.blankHint")}{" "}
                <a
                  href={guidePath(language.value, "sheet")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ui("print.sheetGuide")}
                </a>
              </p>
            )}
          </section>

          <section class="print-section">
            <h3>{ui("print.group.pages")}</h3>
            <ul class="print-options">
              <Option flag="includeSheet" label="print.sheet" pages={count("sheet")} />
              <Option flag="includeStory" label="print.story" pages={count("story")} />
              <Option
                flag="includeFeatureText"
                label="print.featureText"
                pages={count("features")}
              />
              {!settings.blank && (
                <Option
                  flag="featureCards"
                  label="print.featureCards"
                  pages={count("featureCards")}
                />
              )}
            </ul>
          </section>

          {(settings.blank || isCaster || hasSpells) && (
            <section class="print-section">
              <h3>{ui("print.group.spells")}</h3>
              <ul class="print-options">
                {settings.blank ? (
                  <Option flag="blankSpells" label="print.blankSpells" pages={count("spells")} />
                ) : (
                  <>
                    {hasSpells && (
                      <li class="print-option">
                        <label>
                          <input
                            type="checkbox"
                            checked={settings.spellMode !== "none"}
                            onChange={(e) =>
                              updatePrintSettings({
                                spellMode: e.currentTarget.checked ? "details" : "none",
                              })
                            }
                          />
                          <span>{ui("print.spellsChosen")}</span>
                          {settings.spellMode !== "none" && count("spells") > 0 && (
                            <span class="print-count">{count("spells")}</span>
                          )}
                        </label>
                        {settings.spellMode !== "none" && (
                          <Segmented
                            label={ui("print.spellsChosen")}
                            value={settings.spellMode === "compact" ? "compact" : "details"}
                            options={[
                              { value: "details", text: ui("print.spellsStyleDetails") },
                              { value: "compact", text: ui("print.spellsStyleCompact") },
                            ]}
                            onPick={(spellMode) => updatePrintSettings({ spellMode })}
                          />
                        )}
                      </li>
                    )}
                    {isCaster && (
                      <Option
                        flag="includeAvailable"
                        label="print.available"
                        pages={count("available")}
                      />
                    )}
                    {hasSpells && (
                      <Option
                        flag="spellCards"
                        label="print.spellCards"
                        pages={count("spellCards")}
                      />
                    )}
                  </>
                )}
              </ul>
            </section>
          )}

          <section class="print-section">
            <h3>{ui("print.group.paper")}</h3>
            <Segmented
              label={ui("print.paper")}
              value={settings.paper}
              options={[
                { value: "a4", text: ui("print.paperA4") },
                { value: "letter", text: ui("print.paperLetter") },
              ]}
              onPick={(paperSize) => updatePrintSettings({ paper: paperSize })}
            />
            <ul class="print-options">
              <Option flag="lowInk" label="print.lowInk" />
            </ul>
          </section>

          <section class="print-section">
            <h3>{ui("print.group.output")}</h3>
            <div class="print-outputs">
              <OutputCard value="print" title="print.print" hint="print.hint" />
              <OutputCard value="pdf" title="print.pdf" hint="print.pdfHint">
                <ScriptFonts needed={needed} />
              </OutputCard>
            </div>
          </section>

          {!narrow && (
            <div class="print-go">
              <PrintButton
                action={action}
                disabled={pages.length === 0}
                describedBy="print-go-detail"
              />
              <p class="print-go-detail" id="print-go-detail">
                {detail}
              </p>
              <PrintMessages action={action} />
            </div>
          )}
        </aside>

        <PrintPreview
          paper={paper}
          pages={pages}
          id="print-preview"
          hidden={narrow && view === "options"}
          role={narrow ? "tabpanel" : undefined}
          labelledBy={narrow ? "print-tab-preview" : undefined}
        >
          <div class="paper" id="print-paper" ref={paper}>
            {pages.length === 0 && <p class="no-print print-nothing">{ui("print.nothing")}</p>}
            <PagePart.Provider value="sheet">
              {settings.includeSheet &&
                (printedCharacter.value.ruleset === "srd52" ? <FrontPage2024 /> : <FrontPage />)}
              {settings.includeSheet && <FrontMore />}
            </PagePart.Provider>
            <PagePart.Provider value="story">
              {settings.includeStory && <StoryPage />}
            </PagePart.Provider>
            <PagePart.Provider value="features">
              {settings.includeFeatureText && <FeatureText />}
            </PagePart.Provider>
            <PagePart.Provider value="spells">
              <SpellPages />
            </PagePart.Provider>
            <Cards />
          </div>
        </PrintPreview>
      </div>
    </div>
  );
}
