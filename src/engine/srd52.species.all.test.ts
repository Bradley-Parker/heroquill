import { describe, expect, it } from "vitest";
import { bothIndex } from "../test/srd52";
import { breathWeaponOf } from "./actions";
import { createCharacter } from "./character";
import { deriveSheet } from "./derive";

type Character = ReturnType<typeof createCharacter>;

const SPECIES = [
  "dragonborn",
  "dwarf",
  "elf",
  "gnome",
  "goliath",
  "halfling",
  "human",
  "orc",
  "tiefling",
] as const;

function make(species: string, level = 1, pick?: { choice: string; option: string }): Character {
  const c = createCharacter("srd52");
  c.choices.species = `srd52:species/${species}`;
  c.choices.background = "srd52:background/soldier";
  c.classes = [{ classId: "srd52:class/fighter", level }];
  c.abilityBase = { str: 14, dex: 12, con: 14, int: 10, wis: 10, cha: 10 };
  if (pick) {
    c.selections[`srd52:species/${species}/${pick.choice}`] = [`srd52:trait/${pick.option}`];
  }
  return c;
}
const sheetOf = (c: Character) => deriveSheet(c, bothIndex);

describe("the nine 2024 species", () => {
  it("all derive a sheet with no unknown entry", () => {
    for (const s of SPECIES) {
      const sheet = sheetOf(make(s));
      expect(
        sheet.warnings.filter((w) => w.code === "unknownEntry"),
        s,
      ).toEqual([]);
    }
  });

  it("have the speed of the book (the Goliath 35, the others 30)", () => {
    for (const s of SPECIES) expect(sheetOf(make(s)).speed, s).toBe(s === "goliath" ? 35 : 30);
  });

  it("have the darkvision of the book", () => {
    const range = (s: string) => sheetOf(make(s)).senses.darkvision;
    expect(range("dwarf")).toBe(120);
    expect(range("orc")).toBe(120);
    for (const s of ["dragonborn", "elf", "gnome", "tiefling"]) expect(range(s), s).toBe(60);
    expect(range("halfling")).toBeUndefined();
    expect(range("goliath")).toBeUndefined();
  });

  it("ask for the option of a lineage, ancestry or legacy the species has", () => {
    const asked: Record<string, [string, number]> = {
      dragonborn: ["draconic-ancestry", 10],
      elf: ["elven-lineage", 3],
      gnome: ["gnomish-lineage", 2],
      goliath: ["giant-ancestry", 6],
      tiefling: ["fiendish-legacy", 3],
    };
    for (const [s, [choice, n]] of Object.entries(asked)) {
      const pick = sheetOf(make(s)).choices.find((p) => p.key === `srd52:species/${s}/${choice}`);
      expect(pick?.options.length, s).toBe(n);
      expect(pick?.remaining, s).toBe(1);
    }
  });
});

describe("what the traits do", () => {
  it("the Dwarf resists poison and has one more hit point for each level", () => {
    const at = (level: number) => sheetOf(make("dwarf", level));
    expect(at(1).defenses.resistance).toContain("poison");
    expect(at(1).hitPoints.max).toBe(sheetOf(make("human", 1)).hitPoints.max + 1);
    expect(at(5).hitPoints.max).toBe(sheetOf(make("human", 5)).hitPoints.max + 5);
  });

  it("the Orc has Adrenaline Rush as many times as its proficiency bonus, and Relentless Endurance once", () => {
    const sheet = sheetOf(make("orc", 5));
    const rush = sheet.resources.find((r) => r.entry === "srd52:trait/adrenaline-rush");
    expect(rush?.max).toBe(3);
    const relentless = sheet.resources.find((r) => r.entry === "srd52:trait/relentless-endurance");
    expect(relentless?.max).toBe(1);
  });

  it("the Dragonborn takes resistance and the breath weapon from its ancestor", () => {
    const red = (level: number) =>
      sheetOf(
        make("dragonborn", level, { choice: "draconic-ancestry", option: "draconic-ancestor-red" }),
      );
    expect(red(1).defenses.resistance).toContain("fire");
    const breath = (level: number) => breathWeaponOf(red(level), bothIndex);
    expect(breath(1)).toMatchObject({
      dice: "1d10",
      damageType: "fire",
      save: "dex",
      dc: 8 + 2 + 2,
    });
    expect(breath(5)?.dice).toBe("2d10");
    expect(breath(11)?.dice).toBe("3d10");
    expect(breath(17)?.dice).toBe("4d10");
    const silver = sheetOf(
      make("dragonborn", 1, { choice: "draconic-ancestry", option: "draconic-ancestor-silver" }),
    );
    expect(silver.defenses.resistance).toContain("cold");
    expect(silver.defenses.resistance).not.toContain("fire");
  });

  it("an Elf lineage gives its senses, speed and spells, the higher ones at the 3rd and 5th level", () => {
    const lineage = (option: string, level = 1) =>
      sheetOf(make("elf", level, { choice: "elven-lineage", option }));
    expect(lineage("elven-lineage-drow").senses.darkvision).toBe(120);
    expect(lineage("elven-lineage-wood-elf").speed).toBe(35);
    expect(lineage("elven-lineage-high-elf").speed).toBe(30);
    const spells = (level: number) => lineage("elven-lineage-high-elf", level).grantedSpells;
    expect(spells(1)).toContain("srd52:spell/prestidigitation");
    expect(spells(1)).not.toContain("srd52:spell/detect-magic");
    expect(spells(3)).toContain("srd52:spell/detect-magic");
    expect(spells(3)).not.toContain("srd52:spell/misty-step");
    expect(spells(5)).toContain("srd52:spell/misty-step");
  });

  it("a Tiefling legacy gives its resistance and spells, and Thaumaturgy comes with the species", () => {
    const sheet = sheetOf(
      make("tiefling", 5, { choice: "fiendish-legacy", option: "fiendish-legacy-infernal" }),
    );
    expect(sheet.defenses.resistance).toContain("fire");
    for (const spell of ["thaumaturgy", "fire-bolt", "hellish-rebuke", "darkness"]) {
      expect(sheet.grantedSpells, spell).toContain(`srd52:spell/${spell}`);
    }
  });

  it("a Goliath ancestry is used as many times as the proficiency bonus", () => {
    const sheet = sheetOf(
      make("goliath", 5, { choice: "giant-ancestry", option: "giant-ancestry-fires-burn" }),
    );
    const uses = sheet.resources.find((r) => r.entry === "srd52:trait/giant-ancestry-fires-burn");
    expect(uses?.max).toBe(3);
  });
});

describe("the 2024 backgrounds", () => {
  it("a Wood Elf knows Druidcraft", () => {
    const sheet = sheetOf(
      make("elf", 1, { choice: "elven-lineage", option: "elven-lineage-wood-elf" }),
    );
    expect(sheet.grantedSpells).toContain("srd52:spell/druidcraft");
  });

  it("Acolyte, Criminal, Sage and Soldier are there, each with its Origin feat", () => {
    const feat: Record<string, string> = {
      sage: "magic-initiate",
      acolyte: "magic-initiate",
      criminal: "alert",
      soldier: "savage-attacker",
    };
    for (const [slug, f] of Object.entries(feat)) {
      const entry = bothIndex.get(`srd52:background/${slug}`);
      expect(entry, slug).toBeDefined();
      expect((entry?.data as { feat: string }).feat).toBe(`srd52:feat/${f}`);
    }
  });
});

describe("Magic Initiate (2024)", () => {
  /** A Fighter with the given background, or a Human Soldier who takes Magic Initiate with Versatile. */
  function initiate(background: "sage" | "acolyte" | "versatile") {
    const c = make("human");
    if (background === "versatile")
      c.selections["srd52:trait/versatile/versatile-feat"] = ["srd52:feat/magic-initiate"];
    else c.choices.background = `srd52:background/${background}`;
    return c;
  }
  const choice = (c: Character, key: string) => sheetOf(c).choices.find((x) => x.key === key);

  it("the Sage gives the Wizard list: two Wizard cantrips and one level 1 Wizard spell, asking no list", () => {
    const c = initiate("sage");
    const sheet = sheetOf(c);
    expect(sheet.held).toContain("srd52:feat/magic-initiate");
    expect(sheet.held).toContain("srd52:trait/magic-initiate-wizard");
    expect(sheet.choices.some((x) => x.key === "srd52:feat/magic-initiate/spell-list")).toBe(false);
    const cantrips = choice(c, "srd52:trait/magic-initiate-wizard/cantrips");
    const spell = choice(c, "srd52:trait/magic-initiate-wizard/level-1-spell");
    expect(cantrips?.choose).toBe(2);
    expect(cantrips?.options).toContain("srd52:spell/fire-bolt");
    expect(cantrips?.options).not.toContain("srd52:spell/sacred-flame");
    expect(spell?.options).toContain("srd52:spell/magic-missile");
    expect(spell?.options).not.toContain("srd52:spell/cure-wounds");
    expect(spell?.options).not.toContain("srd52:spell/misty-step");
  });

  it("the picked spells are on the sheet, the level 1 spell with a free cast each long rest", () => {
    const c = initiate("sage");
    c.selections["srd52:trait/magic-initiate-wizard/cantrips"] = [
      "srd52:spell/fire-bolt",
      "srd52:spell/mage-hand",
    ];
    c.selections["srd52:trait/magic-initiate-wizard/level-1-spell"] = ["srd52:spell/shield"];
    const sheet = sheetOf(c);
    expect(sheet.grantedSpells).toEqual(
      expect.arrayContaining([
        "srd52:spell/fire-bolt",
        "srd52:spell/mage-hand",
        "srd52:spell/shield",
      ]),
    );
    const free = sheet.resources.find((r) => r.entry === "srd52:trait/magic-initiate-wizard");
    expect(free?.max).toBe(1);
    expect(free?.recovery).toBe("long");
    expect(free?.spell).toBe("srd52:spell/shield");
  });

  it("a list picked before the Sage was chosen is ignored: the Sage's Wizard list stands alone", () => {
    const c = initiate("sage");
    c.selections["srd52:feat/magic-initiate/spell-list"] = ["srd52:trait/magic-initiate-druid"];
    const sheet = sheetOf(c);
    expect(sheet.held).toContain("srd52:trait/magic-initiate-wizard");
    expect(sheet.held).not.toContain("srd52:trait/magic-initiate-druid");
  });

  it("the Acolyte gives the Cleric list", () => {
    const sheet = sheetOf(initiate("acolyte"));
    expect(sheet.held).toContain("srd52:trait/magic-initiate-cleric");
    expect(sheet.held).not.toContain("srd52:trait/magic-initiate-wizard");
    const cantrips = sheet.choices.find(
      (x) => x.key === "srd52:trait/magic-initiate-cleric/cantrips",
    );
    expect(cantrips?.options).toContain("srd52:spell/sacred-flame");
  });

  it("taken another way, the feat asks for one of the three lists", () => {
    const c = initiate("versatile");
    expect(choice(c, "srd52:feat/magic-initiate/spell-list")?.options).toEqual([
      "srd52:trait/magic-initiate-cleric",
      "srd52:trait/magic-initiate-druid",
      "srd52:trait/magic-initiate-wizard",
    ]);
    c.selections["srd52:feat/magic-initiate/spell-list"] = ["srd52:trait/magic-initiate-druid"];
    const cantrips = choice(c, "srd52:trait/magic-initiate-druid/cantrips");
    expect(cantrips?.options).toContain("srd52:spell/druidcraft");
  });
});
