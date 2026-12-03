import { character, content, isForced, shownSheet } from "../../app/store";
import type { DerivedSheet, SpellcastingResult } from "../../engine/derive";
import { OVERRIDE } from "../../engine/overrides";
import { signed, ui } from "../../i18n/ui";
import { MagicIcon } from "../play/icons";
import { Stat } from "./CoreStats";
import { Panel, Pips } from "./parts";

/**
 * What a class can have of spells at its level: the known ones (known casters), or the prepared
 * ones (prepared casters and wizards, who also have a spellbook of a size of its own).
 */
function spellCount(caster: SpellcastingResult) {
  const { preparation, known, prepared } = caster.lists;
  if (preparation === "known")
    return { label: ui("sheet.spellsKnown"), value: caster.spellsKnown ?? known?.allowed };
  return { label: ui("sheet.spellsPrepared"), value: prepared?.allowed };
}

/** Whether the sheet has anything cast with an ability: a class that casts, or a feat or trait that names one. */
export const castsSpells = (s: DerivedSheet) =>
  s.spellcasters.length > 0 || s.grantedCasting.length > 0;

/**
 * Spell attack, save DC, cantrips, spells known or prepared, and the casting ability, for each class; then the
 * attack, DC and ability of each feat or trait that gives spells with an ability of its own (Magic Initiate).
 */
export function SpellcastingStats({ s }: { s: DerivedSheet }) {
  const c = content.value;
  const ch = character.value;
  if (!c || !castsSpells(s)) return null;
  // One block for each entry that gives spells: its spells share its ability, so its numbers.
  const granted = [...new Map(s.grantedCasting.map((g) => [g.source, g])).values()];
  // A class is named when there is anything else; a feat or trait always is (the numbers are its own).
  const titled = s.spellcasters.length + granted.length > 1;
  return (
    <>
      {s.spellcasters.map((caster) => {
        const count = spellCount(caster);
        const book = caster.lists.preparation === "spellbook" ? caster.lists.known : undefined;
        return (
          <div key={caster.classId} class="spell-stats">
            {titled && <h4>{c.name(caster.classId)}</h4>}
            <div class="stat-row stat-row-4">
              <Stat label={ui("sheet.spellAttack")} forced={isForced(OVERRIDE.spellAttack)}>
                {signed(caster.attackBonus)}
              </Stat>
              <Stat label={ui("sheet.spellSaveDc")} forced={isForced(OVERRIDE.spellSaveDc)}>
                {caster.saveDc}
              </Stat>
              <div class="stat">
                <div class="stat-value">{caster.cantripsKnown ?? "—"}</div>
                <div class="stat-label">{ui("sheet.cantrips")}</div>
              </div>
              <div class="stat">
                <div class="stat-value">{count.value ?? "—"}</div>
                <div class="stat-label">{count.label}</div>
              </div>
            </div>
            <p class="muted">
              {ui("sheet.spellAbility")}: {c.name(`${ch.ruleset}:ability/${caster.ability}`)}
              {book && ` · ${ui("sheet.spellbookSize", { count: book.allowed })}`}
            </p>
          </div>
        );
      })}
      {granted.map((g) => (
        <div key={g.source} class="spell-stats">
          <h4>{c.name(g.source)}</h4>
          <div class="stat-row">
            <Stat label={ui("sheet.spellAttack")}>{signed(g.attackBonus)}</Stat>
            <Stat label={ui("sheet.spellSaveDc")}>{g.saveDc}</Stat>
          </div>
          <p class="muted">
            {ui("sheet.spellAbility")}: {c.name(`${ch.ruleset}:ability/${g.ability}`)}
          </p>
        </div>
      ))}
    </>
  );
}

/** Spell attack, save DC, how many spells are known, and the slots to tick off. */
export function SpellcastingPanel() {
  const s = shownSheet.value;
  if (!s || !castsSpells(s)) return null;
  const slots = s.spellSlots.map((n, i) => ({ level: i + 1, n })).filter((x) => x.n > 0);

  return (
    <Panel title={ui("sheet.spellcasting")} tint="magic" icon={MagicIcon}>
      <SpellcastingStats s={s} />
      {slots.length > 0 && <h4>{ui("sheet.spellSlots")}</h4>}
      <ul class="slot-list">
        {slots.map((x) => (
          <li key={x.level}>
            <span class="slot-level">{ui("sheet.slotLevel", { level: x.level })}</span>
            <Pips count={x.n} />
          </li>
        ))}
      </ul>
      {s.pactSlots && (
        <p class="muted">
          {ui("sheet.pact", { count: s.pactSlots.count, level: s.pactSlots.level })}
        </p>
      )}
    </Panel>
  );
}
