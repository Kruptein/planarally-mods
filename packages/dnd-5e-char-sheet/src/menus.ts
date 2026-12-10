import type { CharacterMenuTarget, GlobalId, LocalId, Section } from "@planarally/mod-api";
import { computed } from "vue";

import { api, hasEditAccess, openCharacterSheet } from "./context";

function openSection(shape: GlobalId): Section {
    return {
        title: "Open Character Sheet",
        action: () => {
            void openCharacterSheet(shape);
            return true;
        },
    };
}

export const createShapeContextMenu = computed(() => (shape: LocalId): Section[] => {
    const shapeId = api.shapes.getGlobalId(shape);
    if (shapeId === undefined || !hasEditAccess(shape)) return [];
    return [openSection(shapeId)];
});

// The character's shape can be in another location, opening the sheet checks the access once it's loaded
export const createCharacterContextMenu = computed(() => (character: CharacterMenuTarget): Section[] => [
    openSection(character.shape),
]);
