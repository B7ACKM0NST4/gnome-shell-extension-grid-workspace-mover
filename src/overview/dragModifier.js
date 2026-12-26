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
    const mask = modifierMask(settings);
    return (event.get_state() & mask) === mask;
}
