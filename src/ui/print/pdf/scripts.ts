import type { PdfScript } from "../../../app/printSettings.logic";

/** About how much each language's font weighs, in MB, to say it before it is downloaded. */
export const SCRIPT_MB: Record<PdfScript, number> = {
  ja: 2.1,
  "zh-hans": 2,
  "zh-hant": 1.8,
  ko: 2.3,
};

const KANA = /[぀-ヿㇰ-ㇿｦ-ﾟ]/u;
const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힯]/u;
const HAN = /[㐀-䶿一-鿿豈-﫿\u{20000}-\u{2fa1f}]/u;

/**
 * Which language a text in Chinese characters alone is likely in: the one the device is set to, if
 * it is one of them, or else Japanese (kanji names are the commonest case in a fantasy sheet).
 */
export function hanScript(languages: readonly string[]): PdfScript {
  for (const tag of languages.map((each) => each.toLowerCase())) {
    if (tag.startsWith("ja")) return "ja";
    if (tag.startsWith("ko")) return "ko";
    if (/^zh-(tw|hk|mo)|^zh-hant/.test(tag)) return "zh-hant";
    if (tag.startsWith("zh")) return "zh-hans";
  }
  return "ja";
}

/**
 * The languages whose font a text needs: kana mean Japanese, hangul Korean, and Chinese characters
 * on their own the language `hanScript` picks (Japanese and Korean texts have their own fonts).
 */
export function scriptsIn(text: string, languages: readonly string[]): PdfScript[] {
  const found = new Set<PdfScript>();
  if (KANA.test(text)) found.add("ja");
  if (HANGUL.test(text)) found.add("ko");
  // Kanji with kana are Japanese; Korean hanja are rare and the Korean font lacks them.
  if (HAN.test(text) && !found.has("ja")) found.add(hanScript(languages));
  return [...found];
}
