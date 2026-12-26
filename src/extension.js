// Arbeitsflächen in der Aktivitäten-Übersicht per Drag and Drop verschieben.
// Der Ansatz (Kacheln über InjectionManager erweitern) ist angelehnt an
// „Mission WS“ von Gerald Hofbauer: https://github.com/Gerry3010/mission-ws

import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';
import {WorkspacesView} from 'resource:///org/gnome/shell/ui/workspacesView.js';

import {injectEscapeClose} from './overview/escapeClose.js';
import {LaunchDeckBridge} from './launchDeck/launchDeckBridge.js';
import {WorkspaceDrag} from './overview/workspaceDrag.js';

export default class GridWorkspaceMoverExtension extends Extension {
    enable() {
        const drags = new Map();
        this._drags = drags;
        const settings = this.getSettings();
        this._settings = settings;
        this._injections = new InjectionManager();

        // GNOME baut die Kacheln bei jedem Öffnen der Übersicht neu und
        // durchläuft dabei immer diese Methode.
        this._injections.overrideMethod(WorkspacesView.prototype, '_updateWorkspaces',
            originalMethod => function (...args) {
                originalMethod.apply(this, args);
                for (const tile of this._workspaces) {
                    if (!drags.has(tile))
                        drags.set(tile, new WorkspaceDrag(this, tile, settings, () => drags.delete(tile)));
                }
            });

        injectEscapeClose(this._injections, settings);
        this._launchDeck = new LaunchDeckBridge(settings);
    }

    disable() {
        this._launchDeck.destroy();
        this._launchDeck = null;
        this._injections.clear();
        this._injections = null;
        for (const drag of [...this._drags.values()])
            drag.destroy();
        this._drags = null;
        this._settings = null;
    }
}
