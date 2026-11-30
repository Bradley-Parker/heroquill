import type { InventoryItem } from "../engine/character";
import { type BoardSlot, equipItem, unequipItem } from "../engine/slots";
import { ui } from "../i18n/ui";
import { character, content, updateCharacter } from "./store";
import { offerUndo } from "./undo";

/** Puts an item of the inventory on, in the given place or the first that fits, taking off what was there. */
export function putOn(itemId: string, slot?: BoardSlot): void {
  const index = content.value?.index;
  if (!index) return;
  updateCharacter((d) => equipItem(d.inventory, index, itemId, slot));
}

/** Takes an item off: it stays in the inventory, in the backpack. */
export function takeOff(itemId: string): void {
  updateCharacter((d) => unequipItem(d.inventory, itemId));
}

/**
 * Takes an item out of the inventory, all of it, and offers to put it back where it was in the
 * list, as it was (worn, customized, how many), as long as the same character is open.
 */
export function removeItem(itemId: string, name: string): void {
  const owner = character.value.id;
  const at = character.value.inventory.findIndex((i) => i.itemId === itemId);
  const found = character.value.inventory[at];
  if (!found) return;
  const gone: InventoryItem = structuredClone(found);
  updateCharacter((d) => {
    d.inventory = d.inventory.filter((i) => i.itemId !== itemId);
  });
  offerUndo(ui("undo.deleted", { name }), () => {
    if (character.value.id !== owner) return;
    updateCharacter((d) => {
      if (d.inventory.some((i) => i.itemId === itemId)) return;
      d.inventory.splice(Math.min(at, d.inventory.length), 0, gone);
    });
  });
}
