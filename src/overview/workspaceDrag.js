import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import St from 'gi://St';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {ControlsState} from 'resource:///org/gnome/shell/ui/overviewControls.js';

import {isModifierPressed, isWindowModifierPressed} from './dragModifier.js';

const FULL_OPACITY = 255;

/** Macht eine Arbeitsflächen-Kachel in der Aktivitäten-Übersicht waagerecht ziehbar. */
export class WorkspaceDrag {
    /**
     * @param {object} view WorkspacesView, die alle Kacheln anordnet
     * @param {object} tile Kachel der Arbeitsfläche
     * @param {object} settings Gio.Settings der Extension
     * @param {Function} onDestroyed wird nach dem Aufräumen aufgerufen
     */
    constructor(view, tile, settings, onDestroyed) {
        this._view = view;
        this._tile = tile;
        this._settings = settings;
        this._onDestroyed = onDestroyed;
        this._press = null;
        this._slots = null;

        // Nur der innere Container nimmt Mausereignisse an, die Kachel selbst
        // nicht. „captured-event“ kommt vor dem Klick und dem Fenster-Ziehen.
        this._surface = tile._container;
        this._surface.connectObject('captured-event',
            (_actor, event) => this._onEvent(event), this);
        tile.connectObject('destroy', () => this._onTileDestroyed(), this);
    }

    destroy() {
        this._cancel();
        this._surface.disconnectObject(this);
        this._tile.disconnectObject(this);
        this._onDestroyed();
    }

    _onTileDestroyed() {
        this._slots = null;
        this._release();
        this._onDestroyed();
    }

    _onEvent(event) {
        const type = event.type();
        if (!this._press) {
            return type === Clutter.EventType.BUTTON_PRESS && this._canStart(event)
                ? this._onPress(event)
                : Clutter.EVENT_PROPAGATE;
        }

        if (type === Clutter.EventType.MOTION)
            this._onMotion(event);
        else if (type === Clutter.EventType.BUTTON_RELEASE && event.get_button() === Clutter.BUTTON_PRIMARY)
            this._onRelease(event);
        else if (type === Clutter.EventType.KEY_PRESS && event.get_key_symbol() === Clutter.KEY_Escape)
            this._cancel();
        else if (type === Clutter.EventType.ENTER || type === Clutter.EventType.LEAVE)
            return Clutter.EVENT_PROPAGATE;

        return Clutter.EVENT_STOP;
    }

    _canStart(event) {
        return event.get_button() === Clutter.BUTTON_PRIMARY &&
            isModifierPressed(this._settings, event) &&
            this._view._overviewAdjustment.value === ControlsState.APP_GRID &&
            this._view._workspaces.length > 1 &&
            !this._isWindowDrag(event);
    }

    /** Dann bleibt der Klick bei GNOME, das Fenster selbst ziehen kann. */
    _isWindowDrag(event) {
        return isWindowModifierPressed(this._settings, event) &&
            this._findWindowPreview(event) !== null;
    }

    _onPress(event) {
        const [x, y] = event.get_coords();
        this._press = {x, y, window: this._findWindowPreview(event)};
        this._grab = global.stage.grab(this._surface);

        // Ändert sich während des Ziehens etwas an den Arbeitsflächen, stimmen
        // die gemerkten Plätze nicht mehr.
        global.workspace_manager.connectObject(
            'notify::n-workspaces', () => this._cancel(),
            'workspaces-reordered', () => this._cancel(), this);
        Main.overview.connectObject('hiding', () => this._cancel(), this);
        return Clutter.EVENT_STOP;
    }

    _findWindowPreview(event) {
        const actor = global.stage.get_event_actor(event);
        return this._tile._windows.find(preview => preview.contains(actor)) ?? null;
    }

    _onMotion(event) {
        const [x, y] = event.get_coords();
        const distance = Math.max(Math.abs(x - this._press.x), Math.abs(y - this._press.y));

        if (!this._slots) {
            if (distance < St.Settings.get().drag_threshold)
                return;
            this._beginDrag();
        }
        this._moveTile(x - this._press.x);
    }

    _beginDrag() {
        const tiles = this._view._workspaces;
        this._slots = tiles.map(tile => tile.allocation.x1);
        this._sourceIndex = tiles.indexOf(this._tile);
        this._targetIndex = this._sourceIndex;

        this._tile.remove_all_transitions();
        this._tile.opacity = Math.round(FULL_OPACITY * this._settings.get_int('drag-opacity') / 100);
        this._view.set_child_above_sibling(this._tile, null);
        global.display.set_cursor(Meta.Cursor.DND_IN_DRAG);
    }

    _moveTile(deltaX) {
        const start = this._slots[this._sourceIndex];
        const x = Math.clamp(start + deltaX, Math.min(...this._slots), Math.max(...this._slots));
        this._tile.translation_x = x - start;

        const target = this._nearestSlot(x);
        if (target !== this._targetIndex) {
            this._targetIndex = target;
            this._shiftNeighbours();
        }
    }

    _nearestSlot(x) {
        const distances = this._slots.map(slot => Math.abs(slot - x));
        return distances.indexOf(Math.min(...distances));
    }

    /** Nachbarn rücken auf, damit am Zielplatz eine Lücke entsteht. */
    _shiftNeighbours() {
        this._view._workspaces.forEach((tile, index) => {
            if (tile === this._tile)
                return;
            let slot = index;
            if (index > this._sourceIndex && index <= this._targetIndex)
                slot--;
            else if (index < this._sourceIndex && index >= this._targetIndex)
                slot++;
            this._slide(tile, this._slots[slot] - this._slots[index]);
        });
    }

    _onRelease(event) {
        const {window} = this._press;
        if (!this._slots) {
            this._release();
            this._click(window, event.get_time());
            return;
        }

        const slots = this._slots;
        const target = this._targetIndex;
        const hasMoved = target !== this._sourceIndex;
        const positions = new Map(this._view._workspaces.map(
            (tile, index) => [tile, slots[index] + tile.translation_x]));

        // Erst lösen, sonst würde das eigene Umsortieren als Abbruch gelten.
        this._release();
        if (hasMoved)
            global.workspace_manager.reorder_workspace(this._tile.metaWorkspace, target);
        this._settle(positions, slots);
    }

    /** Ersetzt den Klick von GNOME, den das Abfangen der Maustaste verhindert. */
    _click(window, time) {
        if (window) {
            this._tile._onCloneSelected(window, time);
            return;
        }
        const leaveOverview = this._tile._shouldLeaveOverview();
        this._tile.metaWorkspace.activate(time);
        if (leaveOverview)
            Main.overview.hide();
    }

    _cancel() {
        if (!this._press)
            return;
        const wasDragging = this._slots !== null;
        this._release();
        if (wasDragging) {
            for (const tile of this._view._workspaces)
                this._slide(tile, 0);
            this._restoreLook();
        }
    }

    /** Lässt alle Kacheln von ihrer sichtbaren Stelle auf den neuen Platz gleiten. */
    _settle(positions, slots) {
        this._view._workspaces.forEach((tile, index) => {
            tile.remove_transition('translation-x');
            tile.translation_x = positions.get(tile) - slots[index];
            this._slide(tile, 0);
        });
        this._restoreLook();
    }

    _restoreLook() {
        this._tile.ease({
            opacity: FULL_OPACITY,
            duration: this._settings.get_int('animation-duration'),
            mode: Clutter.AnimationMode.EASE_OUT_QUAD,
        });
        // GNOME setzt die Größe der Kacheln noch nach der alten Reihenfolge.
        this._view._updateWorkspacesState();
        this._view._raiseActiveWorkspace();
    }

    _slide(tile, translationX) {
        tile.ease({
            translation_x: translationX,
            duration: this._settings.get_int('animation-duration'),
            mode: Clutter.AnimationMode.EASE_OUT_QUAD,
        });
    }

    /** Gibt Maus und Signale frei und vergisst den laufenden Zug. */
    _release() {
        if (!this._press)
            return;
        this._press = null;
        this._slots = null;
        this._grab.dismiss();
        this._grab = null;
        global.workspace_manager.disconnectObject(this);
        Main.overview.disconnectObject(this);
        global.display.set_cursor(Meta.Cursor.DEFAULT);
    }
}
