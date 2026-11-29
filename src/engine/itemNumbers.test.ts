import { describe, expect, it } from "vitest";
import { ABILITIES } from "../data/schema";
import { srd51Index } from "../test/srd51";
import { bothIndex } from "../test/srd52";
import { createCharacter } from "./character";
import type { DerivedSheet } from "./derive";
import { deriveSheet } from "./derive";

type Ruleset = "srd51" | "srd52";

function sheetWith(
  ruleset: Ruleset,
  items: string[],
  options: { equipped?: boolean; cls?: string } = {},
) {
  const c = createCharacter(ruleset);
  c.choices.species = `${ruleset}:species/human`;
  c.classes = [{ classId: `${ruleset}:class/${options.cls ?? "fighter"}`, level: 5 }];
  c.abilityBase = { str: 10, dex: 14, con: 12, int: 16, wis: 10, cha: 14 };
  c.inventory = items.map((name) => ({
    itemId: `${ruleset}:item/${name}`,
    quantity: 1,
    equipped: options.equipped ?? true,
  }));
  return deriveSheet(c, ruleset === "srd52" ? bothIndex : srd51Index);
}

const saves = (s: DerivedSheet) => ABILITIES.map((a) => s.saves[a].bonus);
const plus = (list: number[], n: number) => list.map((v) => v + n);

describe("the fixed numbers the magic items of the SRD give while worn or held", () => {
  for (const ruleset of ["srd51", "srd52"] as const) {
    describe(ruleset, () => {
      const bare = sheetWith(ruleset, []);

      it("a cloak and a ring of protection: +1 to armor class and to every saving throw, and they add up", () => {
        for (const item of ["cloak-of-protection", "ring-of-protection"]) {
          const s = sheetWith(ruleset, [item]);
          expect(s.armorClass.value).toBe(bare.armorClass.value + 1);
          expect(saves(s)).toEqual(plus(saves(bare), 1));
        }
        const both = sheetWith(ruleset, ["cloak-of-protection", "ring-of-protection"]);
        expect(both.armorClass.value).toBe(bare.armorClass.value + 2);
        expect(saves(both)).toEqual(plus(saves(bare), 2));
      });

      it("give nothing while only carried", () => {
        const s = sheetWith(ruleset, ["cloak-of-protection"], { equipped: false });
        expect(s.armorClass.value).toBe(bare.armorClass.value);
        expect(saves(s)).toEqual(saves(bare));
      });

      it("bracers of defense: +2 only with no armor and no shield", () => {
        expect(sheetWith(ruleset, ["bracers-of-defense"]).armorClass.value).toBe(
          bare.armorClass.value + 2,
        );
        const shield = sheetWith(ruleset, ["shield"]);
        expect(sheetWith(ruleset, ["shield", "bracers-of-defense"]).armorClass.value).toBe(
          shield.armorClass.value,
        );
        const chain = sheetWith(ruleset, ["chain-mail"]);
        expect(sheetWith(ruleset, ["chain-mail", "bracers-of-defense"]).armorClass.value).toBe(
          chain.armorClass.value,
        );
      });

      it("a staff of power: +2 to armor class, saving throws and the spell attack, not to the save DC", () => {
        const wizard = sheetWith(ruleset, [], { cls: "wizard" });
        const s = sheetWith(ruleset, ["staff-of-power"], { cls: "wizard" });
        expect(s.armorClass.value).toBe(wizard.armorClass.value + 2);
        expect(saves(s)).toEqual(plus(saves(wizard), 2));
        expect(s.spellcasters[0]?.attackBonus).toBe((wizard.spellcasters[0]?.attackBonus ?? 0) + 2);
        expect(s.spellcasters[0]?.saveDc).toBe(wizard.spellcasters[0]?.saveDc);
      });

      it("the wands of the war mage: their own bonus to the spell attack", () => {
        const wizard = sheetWith(ruleset, [], { cls: "wizard" });
        for (const n of [1, 2, 3]) {
          const s = sheetWith(ruleset, [`wand-of-the-war-mage-${n}`], { cls: "wizard" });
          expect(s.spellcasters[0]?.attackBonus).toBe(
            (wizard.spellcasters[0]?.attackBonus ?? 0) + n,
          );
        }
      });

      it("a robe of the archmagi: 15 + Dexterity without armor, +2 to the spell save DC and attack", () => {
        const wizard = sheetWith(ruleset, [], { cls: "wizard" });
        const s = sheetWith(ruleset, ["robe-of-the-archmagi"], { cls: "wizard" });
        expect(s.armorClass.value).toBe(15 + s.abilities.dex.modifier);
        expect(s.spellcasters[0]?.saveDc).toBe((wizard.spellcasters[0]?.saveDc ?? 0) + 2);
        expect(s.spellcasters[0]?.attackBonus).toBe((wizard.spellcasters[0]?.attackBonus ?? 0) + 2);
      });

      it("the luckstone: +1 to saving throws, skills and initiative", () => {
        const s = sheetWith(ruleset, ["stone-of-good-luck-luckstone"]);
        expect(saves(s)).toEqual(plus(saves(bare), 1));
        expect(s.skills.map((k) => k.bonus)).toEqual(bare.skills.map((k) => k.bonus + 1));
        expect(s.initiative).toBe(bare.initiative + 1);
      });

      it("the amulet, gauntlets and headband set a score of 19, and never lower one", () => {
        expect(sheetWith(ruleset, ["amulet-of-health"]).abilities.con.score).toBe(19);
        expect(sheetWith(ruleset, ["gauntlets-of-ogre-power"]).abilities.str.score).toBe(19);
        expect(
          sheetWith(ruleset, ["headband-of-intellect"]).abilities.int.score,
        ).toBeGreaterThanOrEqual(19);
        const strong = createCharacter(ruleset);
        strong.abilityBase = { str: 20, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };
        strong.inventory = [
          { itemId: `${ruleset}:item/gauntlets-of-ogre-power`, quantity: 1, equipped: true },
        ];
        const index = ruleset === "srd52" ? bothIndex : srd51Index;
        expect(deriveSheet(strong, index).abilities.str.score).toBe(20);
      });

      it("a belt of dwarvenkind: +2 Constitution and resistance to poison", () => {
        const s = sheetWith(ruleset, ["belt-of-dwarvenkind"]);
        expect(s.abilities.con.score).toBe(bare.abilities.con.score + 2);
        expect(s.defenses.resistance).toContain("poison");
        expect(s.senses.darkvision).toBe(ruleset === "srd52" ? 60 : undefined);
      });

      it("“to a maximum of 20”: a Constitution of 19 goes to 20, one of 20 or more stays, with no warning", () => {
        const index = ruleset === "srd52" ? bothIndex : srd51Index;
        const con = (score: number) => {
          const c = createCharacter(ruleset);
          c.abilityBase = { str: 10, dex: 10, con: score, int: 10, wis: 10, cha: 10 };
          c.inventory = [
            { itemId: `${ruleset}:item/belt-of-dwarvenkind`, quantity: 1, equipped: true },
          ];
          return deriveSheet(c, index);
        };
        expect(con(19).abilities.con.score).toBe(20);
        expect(con(20).abilities.con.score).toBe(20);
        expect(con(19).warnings.map((w) => w.code)).not.toContain("abilityTooHigh");
      });

      it("a barbarian's capstone comes before the belt's maximum of 20", () => {
        const index = ruleset === "srd52" ? bothIndex : srd51Index;
        const con = (score: number) => {
          const c = createCharacter(ruleset);
          c.classes = [{ classId: `${ruleset}:class/barbarian`, level: 20 }];
          c.abilityBase = { str: 20, dex: 10, con: score, int: 10, wis: 10, cha: 10 };
          c.inventory = [
            { itemId: `${ruleset}:item/belt-of-dwarvenkind`, quantity: 1, equipped: true },
          ];
          return deriveSheet(c, index).abilities.con.score;
        };
        expect(con(16)).toBe(20);
        expect(con(19)).toBe(23);
      });

      it("climbing speeds equal to the walking speed, and the berserker axe's hit points", () => {
        for (const item of ["cloak-of-arachnida", "slippers-of-spider-climbing"]) {
          const s = sheetWith(ruleset, [item]);
          expect(s.movement.climb?.feet).toBe(s.speed);
          expect(s.movement.climb?.half).toBeFalsy();
        }
        expect(sheetWith(ruleset, ["berserker-axe"]).hitPoints.max).toBe(bare.hitPoints.max + 5);
      });

      it("goggles of night and a ring of swimming", () => {
        expect(sheetWith(ruleset, ["goggles-of-night"]).senses.darkvision).toBe(60);
        expect(sheetWith(ruleset, ["ring-of-swimming"]).movement.swim?.feet).toBe(40);
      });
    });
  }

  it("2014: the belts of giant strength and the ioun stones", () => {
    const strength = (item: string) => sheetWith("srd51", [item]).abilities.str.score;
    expect(strength("belt-of-giant-strength-hill")).toBe(21);
    expect(strength("belt-of-giant-strength-stone")).toBe(23);
    expect(strength("belt-of-giant-strength-frost")).toBe(23);
    expect(strength("belt-of-giant-strength-fire")).toBe(25);
    expect(strength("belt-of-giant-strength-cloud")).toBe(27);
    expect(strength("belt-of-giant-strength-storm")).toBe(29);
    // A score the item sets is not one the sheet warns about.
    expect(
      sheetWith("srd51", ["belt-of-giant-strength-storm"]).warnings.map((w) => w.code),
    ).not.toContain("abilityTooHigh");
    const bare = sheetWith("srd51", []);
    expect(sheetWith("srd51", ["ioun-stone-of-agility"]).abilities.dex.score).toBe(
      bare.abilities.dex.score + 2,
    );
    expect(sheetWith("srd51", ["ioun-stone-of-protection"]).armorClass.value).toBe(
      bare.armorClass.value + 1,
    );
  });

  it("2024 only: the talismans' spell attack, the gloves' speeds and the thunderous greatclub's Strength", () => {
    const wizard = (ruleset: Ruleset, items: string[]) =>
      sheetWith(ruleset, items, { cls: "wizard" }).spellcasters[0]?.attackBonus ?? 0;
    expect(wizard("srd51", ["talisman-of-pure-good"])).toBe(wizard("srd51", []));
    expect(wizard("srd52", ["talisman-of-pure-good"])).toBe(wizard("srd52", []) + 2);
    expect(sheetWith("srd51", ["gloves-of-swimming-and-climbing"]).movement.climb?.half).toBe(true);
    const gloves = sheetWith("srd52", ["gloves-of-swimming-and-climbing"]);
    expect(gloves.movement.climb?.feet).toBe(gloves.speed);
    expect(gloves.movement.swim?.feet).toBe(gloves.speed);
    expect(sheetWith("srd52", ["thunderous-greatclub"]).abilities.str.score).toBe(20);
  });

  it("the scarab of protection gives +1 armor class only in 2024, and only the 2024 robe of eyes has truesight", () => {
    const bare51 = sheetWith("srd51", []);
    const bare52 = sheetWith("srd52", []);
    expect(sheetWith("srd51", ["scarab-of-protection"]).armorClass.value).toBe(
      bare51.armorClass.value,
    );
    expect(sheetWith("srd52", ["scarab-of-protection"]).armorClass.value).toBe(
      bare52.armorClass.value + 1,
    );
    expect(sheetWith("srd51", ["robe-of-eyes"]).senses).toEqual({
      ...bare51.senses,
      darkvision: 120,
    });
    expect(sheetWith("srd52", ["robe-of-eyes"]).senses).toEqual({
      ...bare52.senses,
      darkvision: 120,
      truesight: 120,
    });
  });
});
