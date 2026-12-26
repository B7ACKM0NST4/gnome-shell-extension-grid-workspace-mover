import GLib from 'gi://GLib';

import {gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

/** Gibt alle Einstellungen als JSON-Text zurück. */
export function exportSettings(settings) {
    const values = {};
    for (const key of settings.settings_schema.list_keys())
        values[key] = settings.get_value(key).unpack();
    return `${JSON.stringify({extension: settings.schema_id, settings: values}, null, 2)}\n`;
}

/**
 * Übernimmt Einstellungen aus einem JSON-Text. Erst wenn alle Werte gültig
 * sind, wird etwas geändert, damit kein halber Import entsteht.
 *
 * @throws {Error} mit einer Meldung, die man direkt anzeigen kann
 */
export function importSettings(settings, text) {
    const values = readValues(settings, text);
    const variants = Object.entries(values).map(
        ([key, value]) => [key, toVariant(settings.settings_schema, key, value)]);
    for (const [key, variant] of variants)
        settings.set_value(key, variant);
}

export function resetSettings(settings) {
    for (const key of settings.settings_schema.list_keys())
        settings.reset(key);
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
    if (!schema.has_key(key))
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
