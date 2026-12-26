import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences, gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import {ScaleRow} from './preferences/scaleRow.js';
import {exportSettings, importSettings, resetSettings} from './preferences/settingsFile.js';

Gio._promisify(Gtk.FileDialog.prototype, 'open', 'open_finish');
Gio._promisify(Gtk.FileDialog.prototype, 'save', 'save_finish');

const EXPORT_FILE_NAME = 'GNOME-Extension-Grid-Workspace-Mover.json';

// Reihenfolge wie in der Aufzählung im Schema. Eine Funktion statt einer
// Konstante, weil die Übersetzung erst beim Öffnen des Fensters geladen ist.
function getModifierLabels() {
    return [_('None'), _('Ctrl'), _('Alt'), _('Shift')];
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
        const page = new Adw.PreferencesPage();
        page.add(createDragGroup(settings));
        page.add(createLookGroup(settings));
        page.add(createOverviewGroup(settings));
        page.add(createManagementGroup(window, settings));
        window.add(page);
    }
}

function createDragGroup(settings) {
    const group = new Adw.PreferencesGroup({title: _('Dragging')});
    group.add(createModifierRow(settings));
    return group;
}

function createModifierRow(settings) {
    const row = new Adw.ComboRow({
        title: _('Modifier key'),
        subtitle: _('Dragging only works while this key is held down'),
        model: Gtk.StringList.new(getModifierLabels()),
        selected: settings.get_enum('drag-modifier'),
    });
    row.connect('notify::selected', () => {
        if (row.selected !== settings.get_enum('drag-modifier'))
            settings.set_enum('drag-modifier', row.selected);
    });
    // Auch Import und Zurücksetzen sollen sofort in der Liste erscheinen.
    settings.connect('changed::drag-modifier', () => {
        row.selected = settings.get_enum('drag-modifier');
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

function createButtonRow({title, subtitle = '', label, cssClass, onClicked}) {
    const button = new Gtk.Button({label, valign: Gtk.Align.CENTER});
    if (cssClass)
        button.add_css_class(cssClass);
    button.connect('clicked', onClicked);

    const row = new Adw.ActionRow({title, subtitle, activatable_widget: button});
    row.add_suffix(button);
    return row;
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

function showToast(window, title) {
    window.add_toast(new Adw.Toast({
        title,
        // Meldungen können Text aus der Datei enthalten, der kein Markup sein soll.
        use_markup: false,
        // Sonst stünde nach einem Fehler noch die alte Erfolgsmeldung da.
        priority: Adw.ToastPriority.HIGH,
    }));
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
