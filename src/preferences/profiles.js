import {applyValues, PROFILES_KEY, readCurrentValues} from './settingsFile.js';

/** Gespeicherte Profile als Liste aus {name, values}, nach Namen sortiert. */
export function listProfiles(settings) {
    try {
        return JSON.parse(settings.get_string(PROFILES_KEY)).filter(isProfile);
    } catch {
        // Von außen beschädigte Daten sollen das Einstellungsfenster nicht blockieren.
        return [];
    }
}

export function hasProfile(settings, name) {
    return listProfiles(settings).some(profile => profile.name === name);
}

/** Speichert die aktuellen Werte; ein Profil mit demselben Namen wird ersetzt. */
export function saveProfile(settings, name) {
    const others = listProfiles(settings).filter(profile => profile.name !== name);
    const profiles = [...others, {name, values: readCurrentValues(settings)}];
    storeProfiles(settings, profiles.sort((a, b) => a.name.localeCompare(b.name)));
}

/** @throws {Error} mit einer Meldung, die man direkt anzeigen kann */
export function loadProfile(settings, profile) {
    applyValues(settings, profile.values);
}

export function deleteProfile(settings, name) {
    storeProfiles(settings, listProfiles(settings).filter(profile => profile.name !== name));
}

/** Entsprechen die aktuellen Werte diesem Profil? */
export function isActive(settings, profile) {
    // Vom Profil ausgehen: Älteren Profilen fehlen später dazugekommene Einstellungen.
    const current = readCurrentValues(settings);
    return Object.entries(profile.values).every(([key, value]) => current[key] === value);
}

function storeProfiles(settings, profiles) {
    settings.set_string(PROFILES_KEY, JSON.stringify(profiles));
}

function isProfile(profile) {
    return typeof profile?.name === 'string' &&
        typeof profile.values === 'object' && profile.values !== null;
}
