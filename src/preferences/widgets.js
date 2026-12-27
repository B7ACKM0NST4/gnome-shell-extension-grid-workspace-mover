import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';

export function createButton({label, cssClass, onClicked}) {
    const button = new Gtk.Button({label, valign: Gtk.Align.CENTER});
    if (cssClass)
        button.add_css_class(cssClass);
    button.connect('clicked', onClicked);
    return button;
}

export function createButtonRow({title, subtitle = '', ...buttonOptions}) {
    const button = createButton(buttonOptions);
    const row = new Adw.ActionRow({title, subtitle, activatable_widget: button});
    row.add_suffix(button);
    return row;
}

export function showToast(window, title) {
    window.add_toast(new Adw.Toast({
        // Meldungen können fremden Text enthalten (Datei, Profilname), der kein Markup sein soll.
        use_markup: false,
        title,
        // Sonst stünde nach einem Fehler noch die alte Erfolgsmeldung da.
        priority: Adw.ToastPriority.HIGH,
    }));
}
