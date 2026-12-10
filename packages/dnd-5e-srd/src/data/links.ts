import type { SrdModTag } from "../types/character.ts";
import type { CompendiumId, CompendiumKind } from "../types/compendium.ts";

const MOD: SrdModTag = "planarally.dnd-srd-5-1";

// A markdown link to an entry of this mod, labelled with its id by default, e.g. "dispel-magic" as "dispel magic"
export function link(id: CompendiumId<CompendiumKind>, label = id.replaceAll("-", " ")): string {
    return `[${label}](compendium:${MOD}/${id})`;
}
