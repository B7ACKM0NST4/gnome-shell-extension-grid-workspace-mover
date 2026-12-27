import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';

import {gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import {deleteProfile, hasProfile, isActive, listProfiles, loadProfile, saveProfile} from './profiles.js';
import {PROFILES_KEY} from './settingsFile.js';
import {createButton, showToast} from './widgets.js';

const MAX_NAME_LENGTH = 40;

/** Tab, in dem man alle Einstellungen unter einem Namen speichert und wieder lädt. */
export function createProfilesPage(window, settings) {
    const group = new Adw.PreferencesGroup({
        title: _('Saved profiles'),
        description: _('A profile stores all settings under a name. Loading it replaces the current values.'),
    });
    group.set_header_suffix(createButton({
        label: _('Save as…'),
        cssClass: 'suggested-action',
        onClicked: () => askForName(window, settings),
    }));

    let entries = [];
    const markActive = () => {
        for (const {row, profile} of entries) {
            if (profile)
                row.subtitle = isActive(settings, profile) ? _('Active') : '';
        }
    };
    const rebuild = () => {
        entries.forEach(({row}) => group.remove(row));
        entries = listProfiles(settings).map(profile => ({profile, row: createProfileRow(window, settings, profile)}));
        if (entries.length === 0)
            entries = [{row: new Adw.ActionRow({title: _('No profiles saved yet'), sensitive: false})}];
        entries.forEach(({row}) => group.add(row));
        markActive();
    };
    settings.connect('changed', (_settings, key) => key === PROFILES_KEY ? rebuild() : markActive());
    rebuild();

    const page = new Adw.PreferencesPage({title: _('Profiles'), icon_name: 'document-save-symbolic'});
    page.add(group);
    return page;
}

function createProfileRow(window, settings, profile) {
    // Erst Markup abschalten, dann den Namen setzen, sonst stören Zeichen wie „&“.
    const row = new Adw.ActionRow({use_markup: false});
    row.title = profile.name;
    row.add_suffix(createButton({
        label: _('Load'),
        onClicked: () => {
            try {
                loadProfile(settings, profile);
                showToast(window, withName(_('Profile “%s” loaded'), profile.name));
            } catch (error) {
                showToast(window, error.message);
            }
        },
    }));
    row.add_suffix(createButton({
        label: _('Delete'),
        cssClass: 'destructive-action',
        onClicked: () => confirmDelete(window, settings, profile.name),
    }));
    return row;
}

function askForName(window, settings) {
    const entry = new Gtk.Entry({
        placeholder_text: _('Profile name'),
        max_length: MAX_NAME_LENGTH,
        activates_default: true,
    });
    const hint = new Gtk.Label({
        label: _('A profile with this name already exists and will be replaced.'),
        wrap: true,
        visible: false,
    });
    const box = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 8});
    box.append(entry);
    box.append(hint);

    const dialog = new Adw.AlertDialog({
        heading: _('Save current settings as a profile'),
        extra_child: box,
        close_response: 'cancel',
    });
    dialog.add_response('cancel', _('Cancel'));
    dialog.add_response('save', _('Save'));
    dialog.default_response = 'save';
    dialog.set_response_appearance('save', Adw.ResponseAppearance.SUGGESTED);
    dialog.set_response_enabled('save', false);

    const getName = () => entry.text.trim();
    entry.connect('changed', () => {
        dialog.set_response_enabled('save', getName() !== '');
        hint.visible = hasProfile(settings, getName());
    });
    dialog.connect('response::save', () => {
        const name = getName();
        saveProfile(settings, name);
        showToast(window, withName(_('Profile “%s” saved'), name));
    });
    dialog.present(window);
    entry.grab_focus();
}

function confirmDelete(window, settings, name) {
    const dialog = new Adw.AlertDialog({
        heading: withName(_('Delete profile “%s”?'), name),
        body: _('The current settings stay unchanged.'),
        close_response: 'cancel',
    });
    dialog.add_response('cancel', _('Cancel'));
    dialog.add_response('delete', _('Delete'));
    dialog.default_response = 'cancel';
    dialog.set_response_appearance('delete', Adw.ResponseAppearance.DESTRUCTIVE);
    dialog.connect('response::delete', () => deleteProfile(settings, name));
    dialog.present(window);
}

/** Als Funktion ersetzt, weil „$“ in einem Namen sonst eine Sonderbedeutung hätte. */
function withName(text, name) {
    return text.replace('%s', () => name);
}
