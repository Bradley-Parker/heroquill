import { createContext } from "preact";
import { useContext } from "preact/hooks";

/** The option of the print screen a page comes from, written on it as `data-part`. */
export type PagePartKey =
  | "sheet"
  | "story"
  | "features"
  | "spells"
  | "available"
  | "spellCards"
  | "featureCards";

/** Given by the print screen around each group of pages, so that every page can say whose it is. */
export const PagePart = createContext<PagePartKey | undefined>(undefined);

/** The `data-part` of a page: what the print screen counts and lists. */
export const usePagePart = () => useContext(PagePart);
