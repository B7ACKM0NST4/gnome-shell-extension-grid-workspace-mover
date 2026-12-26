import Clutter from 'gi://Clutter';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {SearchController} from 'resource:///org/gnome/shell/ui/searchController.js';

/**
 * Lässt Esc die App-Übersicht direkt schließen, statt erst zur Fensteransicht
 * zu wechseln. GNOME verbindet die Methode bei jedem Öffnen der Übersicht neu,
 * deshalb wirkt die Änderung am Prototyp ab dem nächsten Öffnen.
 *
 * @param {object} injections InjectionManager der Extension, räumt in disable() auf
 * @param {object} settings Gio.Settings der Extension
 */
export function injectEscapeClose(injections, settings) {
    injections.overrideMethod(SearchController.prototype, '_onStageKeyPress',
        originalMethod => function (actor, event) {
            // Einstellung bei jedem Tastendruck lesen, damit ein Umschalten sofort gilt.
            if (settings.get_boolean('escape-closes-overview') && shouldCloseDirectly(this, event)) {
                Main.overview.hide();
                return Clutter.EVENT_STOP;
            }
            return originalMethod.call(this, actor, event);
        });
}

function shouldCloseDirectly(controller, event) {
    // Eine aktive Suche leert Esc weiterhin zuerst, wie GNOME es gewohnt ist.
    // Liegt ein anderes Modal darüber (z. B. Looking Glass), gehört Esc ihm.
    return event.get_key_symbol() === Clutter.KEY_Escape &&
        Main.modalCount <= 1 &&
        !controller._searchActive &&
        controller._showAppsButton.checked;
}
