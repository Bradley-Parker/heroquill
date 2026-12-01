import { describe, expect, it } from "vitest";
import { hanScript, scriptsIn } from "./scripts";

describe("scriptsIn", () => {
  it("needs nothing for European scripts", () => {
    expect(scriptsIn("Олег Ωμέγα Tiếng Việt, Longsword +1", ["it"])).toEqual([]);
  });

  it("reads kana as Japanese, with their kanji", () => {
    expect(scriptsIn("山田 たろう", ["zh-TW"])).toEqual(["ja"]);
  });

  it("reads hangul as Korean", () => {
    expect(scriptsIn("김민준 +2", ["it"])).toEqual(["ko"]);
  });

  it("gives Chinese characters alone the language of the device, Japanese otherwise", () => {
    expect(scriptsIn("长剑", ["zh-CN", "en"])).toEqual(["zh-hans"]);
    expect(scriptsIn("長劍", ["en-US", "zh-Hant-TW"])).toEqual(["zh-hant"]);
    expect(scriptsIn("山田", ["it-IT", "en"])).toEqual(["ja"]);
  });

  it("adds a font for the hanja of a Korean text", () => {
    expect(scriptsIn("金 김", ["ko"])).toEqual(["ko"]);
    expect(scriptsIn("金 김", ["it"])).toEqual(["ko", "ja"]);
  });
});

describe("hanScript", () => {
  it("takes the first language of the list that has its font", () => {
    expect(hanScript(["fr", "zh-HK", "ja"])).toBe("zh-hant");
    expect(hanScript([])).toBe("ja");
  });
});
