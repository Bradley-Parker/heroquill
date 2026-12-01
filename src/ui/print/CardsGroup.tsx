import { printSettings } from "../../app/printSettings";
import { FeatureCards, SpellCards } from "./Cards";
import { PagePart } from "./pagePart";

/** The card pages the settings ask for: spell cards first, then feature cards. */
export function Cards() {
  const settings = printSettings.value;
  if (settings.blank) return null;
  return (
    <>
      <PagePart.Provider value="spellCards">
        {settings.spellCards && <SpellCards />}
      </PagePart.Provider>
      <PagePart.Provider value="featureCards">
        {settings.featureCards && <FeatureCards />}
      </PagePart.Provider>
    </>
  );
}
