import GLib from 'gi://GLib';

import {gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

/** Hier liegen die Profile. Kein Wert zum Exportieren, Laden oder Zurücksetzen. */
export const PROFILES_KEY = 'profiles';

/** Alle aktuellen Einstellungen als {Schlüssel: Wert}, ohne die Profile. */
export function readCurrentValues(settings) {
    return Object.fromEntries(listValueKeys(settings)
        .map(key => [key, settings.get_value(key).unpack()]));
}

/** Gibt alle Einstellungen als JSON-Text zurück. */
export function exportSettings(settings) {
    const data = {extension: settings.schema_id, settings: readCurrentValues(settings)};
    return `${JSON.stringify(data, null, 2)}\n`;
}

/**
 * Übernimmt Einstellungen aus einem JSON-Text.
 *
 * @throws {Error} mit einer Meldung, die man direkt anzeigen kann
 */
export function importSettings(settings, text) {
    applyValues(settings, readValues(settings, text));
}

/**
 * Setzt mehrere Einstellungen. Erst wenn alle Werte gültig sind, wird etwas
 * geändert, damit kein halber Stand entsteht.
 *
 * @throws {Error} mit einer Meldung, die man direkt anzeigen kann
 */
export function applyValues(settings, values) {
    const variants = Object.entries(values).map(
        ([key, value]) => [key, toVariant(settings.settings_schema, key, value)]);
    for (const [key, variant] of variants)
        settings.set_value(key, variant);
}

export function resetSettings(settings) {
    for (const key of listValueKeys(settings))
        settings.reset(key);
}

function listValueKeys(settings) {
    return settings.settings_schema.list_keys().filter(key => key !== PROFILES_KEY);
}

function readValues(settings, text) {
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        throw new Error(_('The file does not contain valid JSON.'));
    }
    if (data?.extension !== settings.schema_id || !isPlainObject(data.settings))
        throw new Error(_('The file does not belong to this extension.'));
    return data.settings;
}

function isPlainObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toVariant(schema, key, value) {
    if (key === PROFILES_KEY || !schema.has_key(key))
        throw new Error(_('Unknown setting: %s').replace('%s', key));

    const schemaKey = schema.get_key(key);
    const type = schemaKey.get_value_type().dup_string();
    const variant = hasMatchingType(type, value) ? new GLib.Variant(type, value) : null;
    if (!variant || !schemaKey.range_check(variant))
        throw new Error(_('Invalid value for %s').replace('%s', key));
    return variant;
}

function hasMatchingType(type, value) {
    if (type === 'i')
        return isInt32(value);
    if (type === 'b')
        return typeof value === 'boolean';
    return typeof value === 'string';
}

function isInt32(value) {
    return Number.isInteger(value) && Math.abs(value) < 2 ** 31;
}
