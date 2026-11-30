/**
 * How the panels of the Play screen are spread over two or three columns on a wide screen. Each
 * column has a theme and starts with it, the most used panel first: how am I (and what I roll to
 * resist), my turn, magic. What is used less (what I carry, rests, features, notes) is the tail:
 * it goes, a theme at a time, where the columns are shortest, so they come out of about the same
 * height. The heights are estimated from what the character has: a rogue with two features and a
 * monk with twenty-five do not need the same plan.
 *
 * The person can arrange the panels themselves (`app/playLayout.ts`): `arrange` gives the columns
 * they set for the number of columns on screen, or builds them from another arrangement of theirs
 * and, with none, from the plan above.
 */

import { type Columns, type Count, type PlayLayout, canHide } from "../../app/playLayout";

/** How am I: hit points, dying, rage and shapes, conditions and the effects in force. */
const STATE = ["hp", "death", "rage", "conditions"];
/** What I do on my turn. */
const TURN = ["attacks", "actions", "classres", "companions"];
/** Spells and the slots they take. */
const MAGIC = ["slots", "spells"];
/** What I roll: checks and saving throws. */
const ROLLS = ["checks"];

/** The tail, in the order it is read in a column: what I carry, resting, who I am, notes. */
export const TAIL: readonly (readonly string[])[] = [
  ["inventory", "coins"],
  ["rests", "hitdice"],
  ["features"],
  ["notes"],
];

/** The themes: panels of one theme are kept together. A panel the character lacks leaves its theme. */
export const GROUPS: readonly (readonly string[])[] = [STATE, TURN, MAGIC, ROLLS, ...TAIL];

/** Every panel in the order of one column: the themes as they are read. */
const DEFAULT_LINE: readonly string[] = GROUPS.flat();

/**
 * The head of each column. With three columns: how I am, my turn, magic; without magic the rolls
 * take the third column, with it they go under the conditions, since saving throws are defence.
 * With two: how I am and what I roll, then everything done on a turn, magic included.
 */
function heads(columns: 2 | 3, magic: boolean): string[][] {
  if (columns === 2)
    return [
      [...STATE, ...ROLLS],
      [...TURN, ...MAGIC],
    ];
  return magic ? [[...STATE, ...ROLLS], TURN, MAGIC] : [STATE, TURN, ROLLS];
}

/** What a character has, as far as the height of the panels goes. */
export interface LayoutFacts {
  attacks: number;
  extraDamage: number;
  /** The cards of the Actions panel. */
  actionCards: number;
  /** How many of the three kinds of action have cards. */
  actionGroups: number;
  hitDiceKinds: number;
  resources: number;
  features: number;
  companions: number;
  /** Places of the equipment board that are shown, and things in the backpack. */
  tiles: number;
  pack: number;
  spells: number;
  rage: boolean;
  wildShape: boolean;
  bardic: boolean;
}

/**
 * About how tall each panel is, in pixels, at the width of a column. Worked out from the panels as
 * they are drawn; they do not have to be exact, only near enough that the columns come out even.
 */
export function estimateHeights(f: LayoutFacts): Record<string, number> {
  return {
    hp: 320,
    death: 0,
    // The active effects and the inspiration cards, then the conditions.
    conditions: 560 + 340 + (f.bardic ? 150 : 0),
    rage: (f.rage ? 130 : 0) + (f.wildShape ? 200 : 0),
    attacks: 150 + 150 * f.attacks + 100 * f.extraDamage,
    actions: 310 + 105 * f.actionCards + 55 * f.actionGroups,
    slots: 540,
    spells: 160 + 175 * f.spells,
    companions: 195 + 150 * f.companions,
    checks: 830,
    classres: 150 + 90 * f.resources,
    hitdice: 100 + 115 * f.hitDiceKinds,
    rests: 480,
    features: 120 + 90 * f.features,
    inventory: 170 + 72 * f.tiles + 85 * f.pack,
    coins: 365,
    notes: 210,
  };
}

/**
 * What it costs, in pixels of the tallest column, to cut a group in two: two panels that belong
 * together are worth keeping in one column unless that makes a column much taller than the others.
 */
const SPLIT_COST = 250;

/**
 * The columns of the screen. Without `order` each column starts with its theme (`heads`) and the
 * tail goes, a theme at a time and the tallest first, to the shortest column; in a column the tail
 * keeps its reading order. With `order` (an arrangement of the person, read column after column)
 * that line is cut into `columns` runs where the tallest column is as short as it can be, counting
 * a cut inside a theme as `SPLIT_COST` more; then the columns are as even as can be.
 */
export function planColumns(
  columns: Count,
  heights: Record<string, number>,
  present: (panel: string) => boolean,
  order?: readonly string[],
): string[][] {
  const high = (panel: string) => heights[panel] ?? 0;
  if (!order) {
    if (columns === 1) return [DEFAULT_LINE.filter(present)];
    const magic = MAGIC.some(present);
    const plan = heads(columns, magic).map((col) => col.filter(present));
    const tall = (col: string[]) => col.reduce((sum, panel) => sum + high(panel), 0);
    const tail = TAIL.map((g) => g.filter(present)).filter((g) => g.length > 0);
    const sizes = plan.map(tall);
    const placed = plan.map(() => new Set<string[]>());
    for (const theme of [...tail].sort((a, b) => tall(b) - tall(a))) {
      const shortest = sizes.indexOf(Math.min(...sizes));
      placed[shortest]?.add(theme);
      sizes[shortest] = (sizes[shortest] ?? 0) + tall(theme);
    }
    return plan.map((col, i) => [...col, ...tail.filter((t) => placed[i]?.has(t)).flat()]);
  }

  const groups = GROUPS.map((g) => g.filter(present)).filter((g) => g.length > 0);
  const line = completeLine(order, present);
  if (columns === 1) return [line];

  const prefix = [0];
  for (const panel of line) prefix.push((prefix[prefix.length - 1] ?? 0) + high(panel));
  const span = (from: number, to: number) => (prefix[to] ?? 0) - (prefix[from] ?? 0);
  // A cut before panel `i` is inside a group when the panel before it is of the same group.
  const groupOf = line.map((_, i) => groups.findIndex((g) => g.includes(line[i] as string)));
  const splits = (cut: number) =>
    cut > 0 && cut < line.length && (groupOf[cut] ?? -1) >= 0 && groupOf[cut - 1] === groupOf[cut]
      ? 1
      : 0;

  const n = line.length;
  const options: number[][] = [];
  if (columns === 2) for (let a = 0; a <= n; a++) options.push([a]);
  else for (let a = 0; a <= n; a++) for (let b = a; b <= n; b++) options.push([a, b]);

  let chosen: number[] = [];
  let lowest = Number.POSITIVE_INFINITY;
  let evenest = Number.POSITIVE_INFINITY;
  for (const cuts of options) {
    const edges = [0, ...cuts, n];
    const tallness = edges.slice(0, -1).map((from, i) => span(from, edges[i + 1] ?? n));
    const cost = Math.max(...tallness) + SPLIT_COST * cuts.reduce((sum, c) => sum + splits(c), 0);
    const squares = tallness.reduce((sum, h) => sum + h * h, 0);
    if (cost < lowest || (cost === lowest && squares < evenest)) {
      chosen = cuts;
      lowest = cost;
      evenest = squares;
    }
  }
  const edges = [0, ...chosen, n];
  return edges.slice(0, -1).map((from, i) => line.slice(from, edges[i + 1]));
}

/** An order made whole: what `present` lets through, once each, then the panels it left out. */
function completeLine(order: readonly string[], present: (panel: string) => boolean): string[] {
  const line: string[] = [];
  for (const panel of [...order, ...DEFAULT_LINE]) {
    if (present(panel) && !line.includes(panel)) line.push(panel);
  }
  return line;
}

/** How many columns are used: the ones asked for, as many as the screen has room for. */
export const columnsUsed = (wanted: 2 | 3, room: Count): Count => (room === 3 ? wanted : room);

/**
 * The columns for `count` columns on screen. The ones the person set for that count come first
 * (what they do not have is left out, what is new goes at the end of the shortest column); with
 * none, another arrangement of theirs read column after column is cut again for this count; with
 * nothing arranged at all it is the plan of the groups. Hidden panels are left out everywhere.
 */
export function arrange(
  count: Count,
  layout: PlayLayout,
  heights: Record<string, number>,
  present: (panel: string) => boolean,
): Columns {
  const shown = (panel: string) =>
    present(panel) && !(canHide(panel) && layout.hidden.includes(panel));
  const own = layout.layouts[count];
  if (own) {
    const cols = own.map((col) => col.filter((p, i) => shown(p) && col.indexOf(p) === i));
    const taken = new Set(cols.flat());
    // A panel in two columns of a damaged file stays in the first.
    for (let c = 0; c < cols.length; c++) {
      cols[c] = (cols[c] ?? []).filter((p) => cols.findIndex((col) => col.includes(p)) === c);
    }
    const high = (col: string[]) => col.reduce((sum, p) => sum + (heights[p] ?? 0), 0);
    for (const panel of DEFAULT_LINE) {
      if (!shown(panel) || taken.has(panel)) continue;
      const shortest = cols.reduce(
        (best, col, i) => (high(col) < high(cols[best] ?? []) ? i : best),
        0,
      );
      cols[shortest]?.push(panel);
    }
    return cols;
  }
  // The arrangement nearest to this count: the next wider one, then the others.
  const nearest = ([3, 2, 1] as const)
    .filter((n) => n !== count)
    .map((n) => layout.layouts[n])
    .find((cols) => cols !== undefined);
  return planColumns(count, heights, shown, nearest?.flat());
}
