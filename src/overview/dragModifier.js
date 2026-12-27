import Clutter from 'gi://Clutter';

const MODIFIER_MASKS = {
    none: 0,
    ctrl: Clutter.ModifierType.CONTROL_MASK,
    alt: Clutter.ModifierType.MOD1_MASK,
    shift: Clutter.ModifierType.SHIFT_MASK,
};

/** Bitmaske der Zusatztaste aus den Einstellungen, 0 heißt: keine nötig. */
export function modifierMask(settings) {
    return MODIFIER_MASKS[settings.get_string('drag-modifier')];
}

/** Ist die eingestellte Zusatztaste gedrückt? */
export function isModifierPressed(settings, event) {
    return isMaskPressed(modifierMask(settings), event);
}

/** Soll dieser Klick statt der Arbeitsfläche ein einzelnes Fenster ziehen? */
export function isWindowModifierPressed(settings, event) {
    const mask = MODIFIER_MASKS[settings.get_string('window-drag-modifier')];
    // Bei gleicher Taste hat die Arbeitsfläche Vorrang, sonst ließe sie sich
    // nicht mehr greifen. Fenster zieht man dann ohne Taste.
    return mask !== 0 && mask !== modifierMask(settings) && isMaskPressed(mask, event);
}

/** Bei vertauschten Rollen (Launch Deck): Ist die Taste gedrückt, mit der man dann Arbeitsflächen zieht? */
export function isSwappedModifierPressed(settings, event) {
    // Sind beide Tasten aus, gilt Alt, sonst ließen sich Arbeitsflächen gar nicht mehr greifen.
    const mask = MODIFIER_MASKS[settings.get_string('window-drag-modifier')] ||
        modifierMask(settings) || MODIFIER_MASKS.alt;
    return isMaskPressed(mask, event);
}

function isMaskPressed(mask, event) {
    return (event.get_state() & mask) === mask;
}
