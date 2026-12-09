import type { GameApi, GlobalId, LocalId } from "@planarally/mod-api";
import type { CompendiumRef } from "@planarally/system-dnd-5e-srd";
import { ref } from "vue";

export const MOD_SOURCE = "pa/charsheet/5e";

export let api: GameApi;
// The id stays valid while the sheet is open, also when the shape is in another location
export const openedCharacterSheet = ref<LocalId | null>(null);
let releaseOpened: (() => void) | undefined;
// Only the last open request is shown
let openRequest = 0;

export function bindApi(gameApi: GameApi): void {
    api = gameApi;
}

// DMs always have edit access. Without the access system nobody gets in, rather than everybody.
export function hasEditAccess(shape: LocalId): boolean {
    return api.systems.access.hasAccessTo(shape, "edit") ?? false;
}

export function hasCompendiumEntry(ref: CompendiumRef): boolean {
    return api.compendium.getEntry(ref) !== undefined;
}

// Keeps the shape loaded while the sheet is open, so the sheet stays open when the location changes
export async function openCharacterSheet(shape: GlobalId): Promise<boolean> {
    const request = ++openRequest;
    const handle = await api.shapes.load(shape);
    if (handle === undefined) return false;
    if (request !== openRequest || !hasEditAccess(handle.id)) {
        handle.release();
        return false;
    }

    const previous = releaseOpened;
    const stopFollowing = handle.onStateChange((state) => {
        if (state === "invalid") closeCharacterSheet();
    });
    releaseOpened = () => {
        stopFollowing();
        handle.release();
    };
    // The previous shape is released afterwards, so the sheet can still save its pending edits to it
    openedCharacterSheet.value = handle.id;
    previous?.();
    return true;
}

export function closeCharacterSheet(): void {
    openRequest++;
    openedCharacterSheet.value = null;
    releaseOpened?.();
    releaseOpened = undefined;
}
