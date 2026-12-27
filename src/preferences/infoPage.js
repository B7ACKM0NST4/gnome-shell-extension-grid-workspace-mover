import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';

import {gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const DEVELOPER = 'B7ACKM0NST4';
const LINKS = [
    ['GitHub', 'https://github.com/B7ACKM0NST4'],
    ['Discord', 'https://discord.gg/Je5MWwAkPY'],
];
const LOGO_SIZE = 64;

/** Tab mit Logo, Version, Links des Entwicklers und kompatiblen Extensions. */
export function createInfoPage(window, {path, metadata}) {
    const page = new Adw.PreferencesPage({title: _('Info'), icon_name: 'help-about-symbolic'});
    page.add(createHeader(path, metadata));
    page.add(createDeveloperGroup(window));
    page.add(createCompatibilityGroup());
    return page;
}

/** Logo, darunter Name und Version, alles mittig. */
function createHeader(path, metadata) {
    const logo = Gtk.Image.new_from_file(`${path}/assets/developer-logo.png`);
    logo.pixel_size = LOGO_SIZE;

    const text = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL});
    text.append(new Gtk.Label({label: metadata.name, css_classes: ['title-3'], justify: Gtk.Justification.CENTER, wrap: true}));
    text.append(new Gtk.Label({
        label: _('Version %s').replace('%s', metadata['version-name']),
        css_classes: ['dim-label'],
    }));

    const box = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 8});
    box.append(logo);
    box.append(text);
    const group = new Adw.PreferencesGroup();
    group.add(box);
    return group;
}

function createDeveloperGroup(window) {
    const group = new Adw.PreferencesGroup();
    group.add(new Adw.ActionRow({title: _('Developer'), subtitle: DEVELOPER, css_classes: ['property']}));
    for (const [title, uri] of LINKS)
        group.add(createLinkRow(window, title, uri));
    return group;
}

function createCompatibilityGroup() {
    const group = new Adw.PreferencesGroup({title: _('Compatible extensions')});
    group.add(new Adw.ActionRow({
        title: 'Launch Deck',
        subtitle: _('Workspaces can also be moved in this start menu. It is optional.'),
    }));
    return group;
}

function createLinkRow(window, title, uri) {
    const row = new Adw.ActionRow({title, subtitle: uri, activatable: true});
    row.add_suffix(new Gtk.Image({icon_name: 'adw-external-link-symbolic'}));
    row.connect('activated', () => new Gtk.UriLauncher({uri}).launch(window, null, null));
    return row;
}
