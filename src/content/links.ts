// The small parts of the news module that the whole app uses: translated texts and the addresses
// of the website. Kept apart from news.ts so that the changelog is loaded only when it is read.
import type { LanguageCode } from "../app/language.logic";

/** A text in every language it has been written in; English is required and is the fallback. */
export type Translated = { en: string } & Partial<Record<Exclude<LanguageCode, "en">, string>>;

/** A text in the wanted language, or in English where it has not been written. */
export function pick(text: Translated, language: string): string {
  return (text as Record<string, string | undefined>)[language] ?? text.en;
}

/** The address of the news page of the website, for each language (the changelog and the roadmap). */
export const NEWS_SLUGS: Record<LanguageCode, string> = {
  en: "changelog",
  it: "novita",
  fr: "nouveautes",
  de: "neuigkeiten",
  es: "novedades",
};

/** `/changelog/` for English, `/it/novita/` for Italian, and so on. */
export const newsPath = (language: string): string => {
  const slug = (NEWS_SLUGS as Record<string, string | undefined>)[language] ?? NEWS_SLUGS.en;
  return language === "en" || !(language in NEWS_SLUGS) ? `/${slug}/` : `/${language}/${slug}/`;
};

/** The address of the page of the website about helping out, for each language. */
export const CONTRIBUTE_SLUGS: Record<LanguageCode, string> = {
  en: "contribute",
  it: "contribuisci",
  fr: "contribuer",
  de: "mitmachen",
  es: "colaborar",
};

/** The invitation to the Discord server (the website has the same address in `site/contribute.mjs`). */
export const DISCORD_URL = "https://discord.gg/k6utY79gYs";

/** `/contribute/` for English, `/it/contribuisci/` for Italian, and so on. */
export const contributePath = (language: string): string => {
  const slug =
    (CONTRIBUTE_SLUGS as Record<string, string | undefined>)[language] ?? CONTRIBUTE_SLUGS.en;
  return language === "en" || !(language in CONTRIBUTE_SLUGS)
    ? `/${slug}/`
    : `/${language}/${slug}/`;
};

/** The address of the guide of the website (how to create a character), for each language. */
export const GUIDE_SLUGS: Record<LanguageCode, string> = {
  en: "guide",
  it: "guida",
  fr: "guide",
  de: "anleitung",
  es: "guia",
};

/** The guides that go deeper into one part of the app, each under the guide. */
export const GUIDE_TOPICS = [
  "sheet",
  "tracker",
  "language",
  "aurora",
  "autotranslate",
  "weblate",
] as const;
export type GuideTopic = (typeof GUIDE_TOPICS)[number];

const TOPIC_SLUGS: Record<GuideTopic, Record<LanguageCode, string>> = {
  sheet: {
    en: "dnd-character-sheet",
    it: "scheda-personaggio-dnd",
    fr: "fiche-personnage-dnd",
    de: "dnd-charakterbogen",
    es: "hoja-personaje-dnd",
  },
  tracker: {
    en: "dnd-initiative-tracker",
    it: "tracker-iniziativa-dnd",
    fr: "suivi-initiative-dnd",
    de: "dnd-initiative-tracker",
    es: "rastreador-iniciativa-dnd",
  },
  // Each language names itself: these pages are found by people looking for D&D in their language.
  language: {
    en: "dnd-in-your-language",
    it: "dnd-in-italiano",
    fr: "dnd-en-francais",
    de: "dnd-auf-deutsch",
    es: "dnd-en-espanol",
  },
  aurora: {
    en: "import-aurora",
    it: "importare-aurora",
    fr: "importer-aurora",
    de: "aurora-importieren",
    es: "importar-aurora",
  },
  autotranslate: {
    en: "auto-translation",
    it: "traduzione-automatica",
    fr: "traduction-automatique",
    de: "automatische-uebersetzung",
    es: "traduccion-automatica",
  },
  weblate: {
    en: "translate-heroquill",
    it: "traduci-heroquill",
    fr: "traduire-heroquill",
    de: "heroquill-uebersetzen",
    es: "traducir-heroquill",
  },
};

/** `/guide/` for English, `/it/guida/` for Italian; with a topic, `/guide/import-aurora/` and so on. */
export const guidePath = (language: string, topic?: GuideTopic): string => {
  const known = language in GUIDE_SLUGS;
  const code = (known ? language : "en") as LanguageCode;
  const base = code === "en" ? `/${GUIDE_SLUGS.en}/` : `/${code}/${GUIDE_SLUGS[code]}/`;
  return topic ? `${base}${TOPIC_SLUGS[topic][code]}/` : base;
};
