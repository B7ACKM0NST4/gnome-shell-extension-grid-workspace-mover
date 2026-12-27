import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences, gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import {createInfoPage} from './preferences/infoPage.js';
import {createProfilesPage} from './preferences/profilesPage.js';
import {ScaleRow} from './preferences/scaleRow.js';
import {exportSettings, importSettings, resetSettings} from './preferences/settingsFile.js';
import {createButtonRow, showToast} from './preferences/widgets.js';

Gio._promisify(Gtk.FileDialog.prototype, 'open', 'open_finish');
Gio._promisify(Gtk.FileDialog.prototype, 'save', 'save_finish');

const EXPORT_FILE_NAME = 'GNOME-Extension-Grid-Workspace-Mover.json';

// Reihenfolge wie in der Aufzählung im Schema. Eine Funktion statt einer
// Konstante, weil die Übersetzung erst beim Öffnen des Fensters geladen ist.
function getModifierLabels(noneLabel) {
    return [noneLabel, _('Ctrl'), _('Alt'), _('Shift')];
}

export default class GridWorkspaceMoverPreferences extends ExtensionPreferences {
    constructor(metadata) {
        super(metadata);
        // Die Shell liest metadata.json nur beim Anmelden. Fehlt dort noch
        // „gettext-domain“, würde GNOME unter der UUID suchen und alles bliebe
        // englisch. Mit der festen Domain gilt immer die Sprache des Systems.
        this.initTranslations('grid-workspace-mover');
    }

    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window.add(createSettingsPage(window, settings));
        window.add(createProfilesPage(window, settings));
        window.add(createInfoPage(window, this));
    }
}

function createSettingsPage(window, settings) {
    const page = new Adw.PreferencesPage({title: _('Settings'), icon_name: 'preferences-system-symbolic'});
    page.add(createDragGroup(settings));
    page.add(createLookGroup(settings));
    page.add(createOverviewGroup(settings));
    page.add(createManagementGroup(window, settings));
    return page;
}

function createDragGroup(settings) {
    const group = new Adw.PreferencesGroup({title: _('Dragging')});
    group.add(createModifierRow(settings, {
        key: 'drag-modifier',
        title: _('Modifier key'),
        subtitle: _('Dragging only works while this key is held down'),
        noneLabel: _('None'),
    }));
    group.add(createModifierRow(settings, {
        key: 'window-drag-modifier',
        title: _('Move single programs'),
        subtitle: _('Hold this key to drag a program to another workspace'),
        noneLabel: _('Off'),
    }));
    return group;
}

function createModifierRow(settings, {key, title, subtitle, noneLabel}) {
    const row = new Adw.ComboRow({
        title,
        subtitle,
        model: Gtk.StringList.new(getModifierLabels(noneLabel)),
        selected: settings.get_enum(key),
    });
    row.connect('notify::selected', () => {
        if (row.selected !== settings.get_enum(key))
            settings.set_enum(key, row.selected);
    });
    // Auch Import und Zurücksetzen sollen sofort in der Liste erscheinen.
    settings.connect(`changed::${key}`, () => {
        row.selected = settings.get_enum(key);
    });
    return row;
}

function createLookGroup(settings) {
    const group = new Adw.PreferencesGroup({title: _('Appearance')});
    group.add(new ScaleRow({
        title: _('Opacity while dragging'),
        subtitle: _('The lower the value, the more transparent the dragged workspace'),
        settings,
        key: 'drag-opacity',
        step: 5,
        format: value => `${value} %`,
    }));
    group.add(new ScaleRow({
        title: _('Animation duration'),
        subtitle: _('How long the workspaces take to slide into place'),
        settings,
        key: 'animation-duration',
        step: 10,
        format: value => value === 0 ? _('Off') : `${value} ms`,
    }));
    return group;
}

function createOverviewGroup(settings) {
    const group = new Adw.PreferencesGroup({title: _('Overview')});
    const row = new Adw.SwitchRow({
        title: _('Esc closes the overview immediately'),
        subtitle: _('Skips the window view when closing the app grid'),
    });
    // Die Bindung zeigt auch Import und Zurücksetzen sofort am Schalter.
    settings.bind('escape-closes-overview', row, 'active', Gio.SettingsBindFlags.DEFAULT);
    group.add(row);
    return group;
}

function createManagementGroup(window, settings) {
    const group = new Adw.PreferencesGroup({title: _('Management')});
    group.add(createButtonRow({
        title: _('Export settings'),
        subtitle: _('Save all values to a file'),
        label: _('Export…'),
        onClicked: () => runFileAction(window, () => exportToFile(window, settings)),
    }));
    group.add(createButtonRow({
        title: _('Import settings'),
        subtitle: _('Replaces the current values'),
        label: _('Import…'),
        onClicked: () => runFileAction(window, () => importFromFile(window, settings)),
    }));
    group.add(createButtonRow({
        title: _('Reset to defaults'),
        label: _('Reset…'),
        cssClass: 'destructive-action',
        onClicked: () => confirmReset(window, settings),
    }));
    return group;
}

/** Zeigt das Ergebnis als Toast; ein abgebrochener Dateidialog ist kein Fehler. */
async function runFileAction(window, action) {
    try {
        showToast(window, await action());
    } catch (error) {
        if (!isDialogClosed(error))
            showToast(window, error.message);
    }
}

function isDialogClosed(error) {
    return error instanceof GLib.Error &&
        (error.matches(Gtk.DialogError, Gtk.DialogError.DISMISSED) ||
         error.matches(Gtk.DialogError, Gtk.DialogError.CANCELLED));
}

async function exportToFile(window, settings) {
    const dialog = new Gtk.FileDialog({
        title: _('Export settings'),
        initial_name: EXPORT_FILE_NAME,
    });
    const file = await dialog.save(window, null);
    const bytes = new TextEncoder().encode(exportSettings(settings));
    file.replace_contents(bytes, null, false, Gio.FileCreateFlags.NONE, null);
    return _('Settings exported');
}

async function importFromFile(window, settings) {
    const filter = new Gtk.FileFilter({name: _('JSON files')});
    filter.add_suffix('json');
    const dialog = new Gtk.FileDialog({
        title: _('Import settings'),
        default_filter: filter,
    });
    const file = await dialog.open(window, null);
    const [, bytes] = file.load_contents(null);
    importSettings(settings, new TextDecoder().decode(bytes));
    return _('Settings imported');
}

function confirmReset(window, settings) {
    const dialog = new Adw.AlertDialog({
        heading: _('Reset settings?'),
        body: _('All values will be set to their defaults.'),
        default_response: 'cancel',
        close_response: 'cancel',
    });
    dialog.add_response('cancel', _('Cancel'));
    dialog.add_response('reset', _('Reset'));
    dialog.set_response_appearance('reset', Adw.ResponseAppearance.DESTRUCTIVE);
    dialog.connect('response::reset', () => {
        resetSettings(settings);
        showToast(window, _('Defaults restored'));
    });
    dialog.present(window);
}
