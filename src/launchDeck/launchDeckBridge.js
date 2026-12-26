import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import {LaunchDeckDrag} from './launchDeckDrag.js';

const LAUNCH_DECK = 'launch-deck@andi.local';

/** Hängt das Verschieben an das Startmenü „Launch Deck“, sobald und solange es läuft. */
export class LaunchDeckBridge {
    constructor(settings) {
        this._settings = settings;
        this._deck = null;
        this._drag = null;
        // Launch Deck kann nach dieser Extension starten, aus- und wieder eingeschaltet werden.
        Main.extensionManager.connectObject('extension-state-changed', () => this._sync(), this);
        this._sync();
    }

    destroy() {
        Main.extensionManager.disconnectObject(this);
        this._detach();
    }

    _sync() {
        const deck = Main.extensionManager.lookup(LAUNCH_DECK)?.stateObj?.deck ?? null;
        if (deck === this._deck)
            return;
        this._detach();
        // Ältere Fassungen von Launch Deck haben die nötigen Anknüpfpunkte noch nicht.
        if (!deck?.dropPress)
            return;
        this._deck = deck;
        this._drag = new LaunchDeckDrag(deck, this._settings, () => {
            this._deck = null;
            this._drag = null;
        });
    }

    _detach() {
        this._drag?.destroy();
        this._drag = null;
        this._deck = null;
    }
}
