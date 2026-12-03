import { describe, expect, it } from "vitest";
import { srd52Index } from "../test/srd52";
import { createCharacter } from "./character";
import { deriveSheet } from "./derive";

/** A 2024 character of one class and subclass, every score 14 but the one named (+2, or 16 and +3). */
function sheetOf(cls: string, subclass: string, level: number, high?: "str" | "cha") {
  const c = createCharacter("srd52");
  c.choices.species = "srd52:species/human";
  c.abilityBase = { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 };
  if (high) c.abilityBase[high] = 16;
  c.classes = [{ classId: `srd52:class/${cls}`, level, subclassId: `srd52:subclass/${subclass}` }];
  return deriveSheet(c, srd52Index);
}

const valuesOf = (sheet: ReturnType<typeof sheetOf>, feature: string) =>
  sheet.featureValues[`srd52:feature/${feature}`];

describe("the numbers the 2024 subclass features show", () => {
  it("Intimidating Presence: DC 8 + Strength modifier + Proficiency Bonus", () => {
    const at14 = sheetOf("barbarian", "path-of-the-berserker", 14, "str");
    expect(valuesOf(at14, "path-of-the-berserker-intimidating-presence")).toEqual([
      { name: "dc", value: "16" }, // 8 + 3 + 5
    ]);
  });

  it("Preserve Life: five times the Cleric level", () => {
    expect(valuesOf(sheetOf("cleric", "life-domain", 3), "life-domain-preserve-life")).toEqual([
      { name: "hp", value: "15" },
    ]);
    expect(valuesOf(sheetOf("cleric", "life-domain", 20), "life-domain-preserve-life")).toEqual([
      { name: "hp", value: "100" },
    ]);
  });

  it("Land's Aid: 2d6, 3d6 at Druid level 10, 4d6 at 14", () => {
    const dice = (level: number) =>
      valuesOf(sheetOf("druid", "circle-of-the-land", level), "circle-of-the-land-lands-aid");
    expect(dice(3)).toEqual([{ name: "dice", value: "2d6" }]);
    expect(dice(9)).toEqual([{ name: "dice", value: "2d6" }]);
    expect(dice(10)).toEqual([{ name: "dice", value: "3d6" }]);
    expect(dice(14)).toEqual([{ name: "dice", value: "4d6" }]);
  });

  it("Land's Aid counts the Druid level, not the whole character's", () => {
    const c = createCharacter("srd52");
    c.choices.species = "srd52:species/human";
    c.abilityBase = { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 };
    c.classes = [
      { classId: "srd52:class/druid", level: 9, subclassId: "srd52:subclass/circle-of-the-land" },
      { classId: "srd52:class/fighter", level: 5 },
    ];
    expect(
      deriveSheet(c, srd52Index).featureValues["srd52:feature/circle-of-the-land-lands-aid"],
    ).toEqual([{ name: "dice", value: "2d6" }]);
  });

  it("Dark One's Blessing: Charisma modifier + Warlock level", () => {
    const at5 = sheetOf("warlock", "fiend-patron", 5, "cha");
    expect(valuesOf(at5, "fiend-patron-dark-ones-blessing")).toEqual([
      { name: "tempHp", value: "8" }, // 3 + 5
    ]);
  });

  it("Holy Nimbus: Charisma modifier + Proficiency Bonus", () => {
    const at20 = sheetOf("paladin", "oath-of-devotion", 20, "cha");
    expect(valuesOf(at20, "oath-of-devotion-holy-nimbus")).toEqual([
      { name: "damage", value: "9" }, // 3 + 6
    ]);
  });
});
