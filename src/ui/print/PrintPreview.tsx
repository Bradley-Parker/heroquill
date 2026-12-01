import type { ComponentChildren, RefObject } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { language } from "../../app/language";
import { type UiKey, ui } from "../../i18n/ui";
import type { PagePartKey } from "./pagePart";

/** One printed page as the screen counts it: the option it comes from, and its element. */
export interface PrintedPage {
  part: PagePartKey | undefined;
  el: HTMLElement;
}

/** The name of each option, to say whose a page is. */
export const PART_LABEL: Record<PagePartKey, UiKey> = {
  sheet: "print.sheet",
  story: "print.story",
  features: "print.featureText",
  spells: "print.spellsChosen",
  available: "print.availableTitle",
  spellCards: "print.spellCards",
  featureCards: "print.featureCards",
};

const pagesOf = (paper: HTMLElement): PrintedPage[] =>
  [...paper.querySelectorAll<HTMLElement>(":scope > .p-page")].map((el) => ({
    part: (el.dataset.part as PagePartKey | undefined) ?? undefined,
    el,
  }));

/**
 * The pages on the paper, kept up to date as the options change: the long texts are put on their
 * pages after they are measured, so the list is read again whenever the paper's children change.
 */
export function usePrintedPages(paper: RefObject<HTMLElement>): PrintedPage[] {
  const [pages, setPages] = useState<PrintedPage[]>([]);
  useLayoutEffect(() => {
    const el = paper.current;
    if (!el) return;
    const read = () =>
      setPages((old) => {
        const next = pagesOf(el);
        const same =
          old.length === next.length &&
          old.every((page, i) => page.el === next[i]?.el && page.part === next[i]?.part);
        return same ? old : next;
      });
    read();
    const observer = new MutationObserver(read);
    observer.observe(el, { childList: true });
    return () => observer.disconnect();
  }, [paper]);
  return pages;
}

/** "1 page", "7 pages" in the language of the app. */
export function pagesText(n: number): string {
  const one = new Intl.PluralRules(language.value).select(n) === "one";
  return ui(one ? "print.pages.one" : "print.pages.other", { n });
}

/**
 * The pages as sheets of paper, drawn smaller when the screen is narrower than the paper (a
 * `transform`, which leaves the layout of the pages as it is: the PDF reads them at their real size,
 * see `writePdf`), with a bar to go to any page. When its tab is not shown (on a phone) it is moved
 * out of sight rather than taken away: the pages must stay laid out, to be counted and read.
 */
export function PrintPreview({
  paper,
  pages,
  children,
  id,
  hidden = false,
  role,
  labelledBy,
}: {
  paper: RefObject<HTMLDivElement>;
  pages: PrintedPage[];
  children: ComponentChildren;
  id?: string;
  hidden?: boolean;
  role?: "tabpanel" | undefined;
  labelledBy?: string | undefined;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  // The scale that fits the paper to the width it has, and the room the smaller paper takes.
  useLayoutEffect(() => {
    const box = frame.current;
    const sheet = paper.current;
    if (!box || !sheet) return;
    const fit = () => {
      const scale = Math.min(1, box.clientWidth / sheet.offsetWidth);
      sheet.style.transform = `scale(${scale})`;
      box.style.height = `${sheet.offsetHeight * scale}px`;
      box.style.setProperty("--preview-scale", String(scale));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(sheet);
    fit();
    return () => observer.disconnect();
  }, [paper]);

  // The page in view: the last one whose top has passed the upper part of the window.
  useEffect(() => {
    let frameId = 0;
    const update = () => {
      frameId = 0;
      const line = window.innerHeight * 0.35;
      let index = 0;
      pages.forEach((page, i) => {
        if (page.el.getBoundingClientRect().top < line) index = i;
      });
      setCurrent(index);
    };
    const onScroll = () => {
      if (!frameId) frameId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frameId);
    };
  }, [pages]);

  return (
    <div
      class={`print-preview${hidden ? " print-away" : ""}`}
      id={id}
      role={role}
      aria-labelledby={labelledBy}
      aria-hidden={hidden || undefined}
      inert={hidden}
    >
      {pages.length > 0 && (
        <nav class="print-pagebar no-print" aria-label={ui("print.preview")}>
          <span class="print-pagebar-count">
            {pages.length > 1
              ? ui("print.pageOf", { n: current + 1, total: pages.length })
              : pagesText(1)}
          </span>
          <ol class="print-pagebar-pages">
            {pages.map((page, i) => (
              <li
                key={`page-${i + 1}`}
                class={i > 0 && pages[i - 1]?.part !== page.part ? "new-part" : undefined}
              >
                <button
                  type="button"
                  class={i === current ? "on" : undefined}
                  aria-current={i === current ? "page" : undefined}
                  aria-label={ui("print.goToPage", { n: i + 1 })}
                  title={page.part ? ui(PART_LABEL[page.part]) : undefined}
                  onClick={() => page.el.scrollIntoView({ behavior: "smooth", block: "start" })}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div class="paper-frame" ref={frame}>
        {children}
      </div>
    </div>
  );
}
