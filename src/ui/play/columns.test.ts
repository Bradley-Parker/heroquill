import { describe, expect, it } from "vitest";
import type { PlayLayout } from "../../app/playLayout";
import {
  GROUPS,
  type LayoutFacts,
  arrange,
  columnsUsed,
  estimateHeights,
  planColumns,
} from "./columns";

const facts = (over: Partial<LayoutFacts> = {}): LayoutFacts => ({
  attacks: 1,
  extraDamage: 0,
  actionCards: 2,
  actionGroups: 1,
  hitDiceKinds: 1,
  resources: 1,
  features: 10,
  companions: 0,
  tiles: 4,
  pack: 4,
  spells: 0,
  rage: false,
  wildShape: false,
  bardic: false,
  ...over,
});

const everything = () => true;
const noMagic = (panel: string) => panel !== "slots" && panel !== "spells";
const tall = (col: string[], h: Record<string, number>) => col.reduce((s, p) => s + (h[p] ?? 0), 0);

describe("the columns of the Play screen", () => {
  it("is one column of everything on a phone, in the order of the themes", () => {
    const [only] = planColumns(1, estimateHeights(facts()), everything);
    expect(only?.slice(0, 4)).toEqual(["hp", "death", "rage", "conditions"]);
    expect(only?.at(-1)).toBe("notes");
  });

  it("keeps every panel once", () => {
    for (const columns of [2, 3] as const) {
      const plan = planColumns(columns, estimateHeights(facts({ spells: 6 })), everything);
      const all = plan.flat();
      expect(new Set(all).size).toBe(all.length);
      expect(all.length).toBe(GROUPS.flat().length);
    }
  });

  it("starts each column with its theme, the most used panel first", () => {
    const h = estimateHeights(facts({ spells: 6, features: 30 }));
    const firsts = (plan: string[][]) => plan.map((col) => col[0]);
    // Three columns: how I am, my turn, magic; the rolls go under the conditions.
    const three = planColumns(3, h, everything);
    expect(firsts(three)).toEqual(["hp", "attacks", "slots"]);
    expect(three[0]?.slice(0, 5)).toEqual(["hp", "death", "rage", "conditions", "checks"]);
    expect(three[1]?.slice(0, 4)).toEqual(["attacks", "actions", "classres", "companions"]);
    // Without magic the rolls have the third column.
    expect(firsts(planColumns(3, h, noMagic))).toEqual(["hp", "attacks", "checks"]);
    // Two columns: how I am and what I roll, then the turn with its magic.
    const two = planColumns(2, h, everything);
    expect(firsts(two)).toEqual(["hp", "attacks"]);
    expect(two[1]?.slice(4, 6)).toEqual(["slots", "spells"]);
  });

  it("keeps a group in one column unless that makes a column much taller", () => {
    // A character with little to split: nothing is cut inside a group.
    const plan = planColumns(3, estimateHeights(facts({ features: 12 })), noMagic);
    for (const group of GROUPS) {
      const holders = plan.filter((col) => group.some((p) => col.includes(p)));
      expect(holders.length, group.join()).toBeLessThanOrEqual(1);
    }
  });

  it("leaves out what the character has not, and spells with it", () => {
    const plan = planColumns(3, estimateHeights(facts()), noMagic).flat();
    expect(plan).not.toContain("spells");
    expect(plan).not.toContain("slots");
    expect(plan).toContain("features");
  });

  it("comes out about even for a character with little, much or a lot of features", () => {
    for (const f of [
      facts(),
      facts({ features: 28, actionCards: 9, actionGroups: 3 }),
      facts({ features: 3, pack: 12 }),
    ]) {
      const h = estimateHeights(f);
      for (const columns of [2, 3] as const) {
        const plan = planColumns(columns, h, noMagic);
        const heights = plan.map((col) => tall(col, h));
        // No column is more than a panel's worth taller than the average.
        const average = heights.reduce((a, b) => a + b, 0) / columns;
        expect(Math.max(...heights)).toBeLessThan(average * 1.35);
      }
    }
  });

  it("changes with the character: the tail goes where there is room", () => {
    const small = planColumns(3, estimateHeights(facts({ features: 3 })), noMagic);
    const big = planColumns(3, estimateHeights(facts({ features: 30 })), noMagic);
    expect(small).not.toEqual(big);
    // With thirty features the features take the shortest column, under the rolls, and leave
    // what is carried and the rests to the others.
    const withFeatures = big.find((col) => col.includes("features")) ?? [];
    expect(withFeatures[0]).toBe("checks");
    expect(withFeatures).not.toContain("inventory");
  });

  it("keeps the tail in its reading order inside a column", () => {
    const plan = planColumns(2, estimateHeights(facts({ features: 2, pack: 1 })), noMagic);
    const tail = ["inventory", "coins", "rests", "hitdice", "features", "notes"];
    for (const col of plan) {
      const mine = col.filter((p) => tail.includes(p));
      expect(mine).toEqual(tail.filter((p) => mine.includes(p)));
    }
  });

  describe("the arrangement of the person", () => {
    const heights = estimateHeights(facts());
    const layout = (over: Partial<PlayLayout> = {}): PlayLayout => ({
      wanted: 3,
      layouts: {},
      hidden: [],
      ...over,
    });

    it("is the plan of the groups while the person has arranged nothing", () => {
      expect(arrange(3, layout(), heights, noMagic)).toEqual(planColumns(3, heights, noMagic));
    });

    it("leaves out what the person hid, but never an essential panel", () => {
      const plan = arrange(
        3,
        layout({ hidden: ["notes", "conditions", "hp", "coins"] }),
        heights,
        noMagic,
      ).flat();
      expect(plan).not.toContain("notes");
      expect(plan).not.toContain("conditions");
      expect(plan).not.toContain("coins");
      expect(plan).toContain("hp");
    });

    it("uses the columns the person set, with what is new at the end of the shortest one", () => {
      const own = [["attacks", "hp"], ["checks"], []];
      const plan = arrange(3, layout({ layouts: { 3: own } }), heights, noMagic);
      expect(plan[0]?.slice(0, 2)).toEqual(["attacks", "hp"]);
      expect(plan[1]?.[0]).toBe("checks");
      // Everything the character has is there once, though the person named only three panels.
      const all = plan.flat();
      expect(new Set(all).size).toBe(all.length);
      expect(all.length).toBe(GROUPS.flat().length - 2);
      expect(plan[2]?.length).toBeGreaterThan(0);
    });

    it("drops a panel the character does not have and a panel named twice", () => {
      const own = [["spells", "hp", "hp"], ["checks", "hp"], []];
      const plan = arrange(3, layout({ layouts: { 3: own } }), heights, noMagic).flat();
      expect(plan).not.toContain("spells");
      expect(plan.filter((p) => p === "hp")).toHaveLength(1);
    });

    it("cuts another arrangement of the person's again for a count they have not set", () => {
      const own = [["checks", "attacks"], ["hp"], ["notes"]];
      const two = arrange(2, layout({ layouts: { 3: own } }), heights, noMagic);
      expect(two).toHaveLength(2);
      // Read column after column the order is theirs: checks, attacks, hp, notes, then what was left.
      expect(two.flat().slice(0, 4)).toEqual(["checks", "attacks", "hp", "notes"]);
    });

    it("gives one column of the arrangement for a phone", () => {
      const own = [["checks", "attacks"], ["hp"], ["notes"]];
      const [only, ...rest] = arrange(1, layout({ layouts: { 3: own } }), heights, noMagic);
      expect(rest).toEqual([]);
      expect(only?.slice(0, 4)).toEqual(["checks", "attacks", "hp", "notes"]);
    });

    it("uses as many columns as asked for when there is room, and as many as there is room for", () => {
      expect(columnsUsed(2, 3)).toBe(2);
      expect(columnsUsed(3, 3)).toBe(3);
      expect(columnsUsed(3, 2)).toBe(2);
      expect(columnsUsed(2, 1)).toBe(1);
    });
  });

  it("puts the notes at the end of the shortest column", () => {
    const h = estimateHeights(facts({ features: 30 }));
    const plan = planColumns(3, h, noMagic);
    const withoutNotes = plan.map((col) =>
      tall(
        col.filter((p) => p !== "notes"),
        h,
      ),
    );
    const holder = plan.findIndex((col) => col.includes("notes"));
    expect(withoutNotes[holder]).toBe(Math.min(...withoutNotes));
    expect(plan[holder]?.at(-1)).toBe("notes");
  });
});
