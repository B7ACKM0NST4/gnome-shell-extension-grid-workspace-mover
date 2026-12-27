import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import St from 'gi://St';

import {isModifierPressed, isSwappedModifierPressed, isWindowModifierPressed, modifierMask} from '../overview/dragModifier.js';

// Ab 8 Pixeln beginnt Launch Deck selbst zu ziehen, diese Extension muss vorher zugreifen.
const MAX_THRESHOLD = 8;

/**
 * Macht die Arbeitsflächen im Launch Deck ziehbar. Launch Deck ordnet sie auf einem Bogen an,
 * darum wird nicht in Pixeln verschoben, sondern in Plätzen (plate.slide).
 */
export class LaunchDeckDrag {
    /**
     * @param {object} deck das Launch Deck
     * @param {object} settings Gio.Settings der Extension
     * @param {Function} onDeckDestroyed wird aufgerufen, wenn Launch Deck endet
     */
    constructor(deck, settings, onDeckDestroyed) {
        this._deck = deck;
        this._actor = deck.actor;
        this._settings = settings;
        this._press = null;
        this._centers = null;

        this._actor.connectObject(
            'captured-event', (_actor, event) => this._onEvent(event),
            'notify::visible', () => this._forget(),
            'destroy', () => {
                this._forget();
                onDeckDestroyed();
            }, this);
    }

    destroy() {
        this._cancel();
        this._actor.disconnectObject(this);
    }

    _onEvent(event) {
        const type = event.type();
        if (type === Clutter.EventType.BUTTON_PRESS && !this._centers) {
            // Der Klick selbst gehört weiter Launch Deck, erst das Ziehen wird übernommen.
            this._press = this._canStart(event) ? this._readPress(event) : null;
            return Clutter.EVENT_PROPAGATE;
        }
        if (!this._press)
            return Clutter.EVENT_PROPAGATE;
        if (!this._deck.opened) {
            this._cancel();
            return Clutter.EVENT_PROPAGATE;
        }

        if (type === Clutter.EventType.MOTION)
            return this._onMotion(event);
        if (type === Clutter.EventType.BUTTON_RELEASE && event.get_button() === Clutter.BUTTON_PRIMARY)
            return this._onRelease();
        if (type === Clutter.EventType.KEY_PRESS && event.get_key_symbol() === Clutter.KEY_Escape && this._centers) {
            this._cancel();
            return Clutter.EVENT_STOP;
        }
        return Clutter.EVENT_PROPAGATE;
    }

    _canStart(event) {
        if (event.get_button() !== Clutter.BUTTON_PRIMARY || !this._deck.opened || this._deck.busy)
            return false;
        if (this._deck.plates.length < 2)
            return false;
        // Im Launch Deck einstellbar: Ziehen ohne Taste gehört den Fenstern. Ältere Fassungen kennen das nicht.
        if (this._deck.windowsFirst)
            return isSwappedModifierPressed(this._settings, event);
        return isModifierPressed(this._settings, event) && !this._isWindowDrag(event);
    }

    /** Dann bleibt der Klick bei Launch Deck, das Fenster selbst ziehen kann. */
    _isWindowDrag(event) {
        // Ohne Zusatztaste ging das hier schon immer mit Strg, das bleibt neben der einstellbaren Taste.
        const isCtrlDrag = modifierMask(this._settings) === 0 &&
            (event.get_state() & Clutter.ModifierType.CONTROL_MASK) !== 0;
        return isCtrlDrag || (isWindowModifierPressed(this._settings, event) && this._isOnWindow(event));
    }

    _isOnWindow(event) {
        let actor = global.stage.get_event_actor(event);
        while (actor && actor !== this._actor && !actor.window)
            actor = actor.get_parent();
        return !!actor?.window;
    }

    _readPress(event) {
        let actor = global.stage.get_event_actor(event);
        while (actor && actor !== this._actor && !actor.plate)
            actor = actor.get_parent();
        const [x, y] = event.get_coords();
        return actor?.plate ? {plate: actor.plate, x, y} : null;
    }

    _onMotion(event) {
        const [x, y] = event.get_coords();
        if (!this._centers) {
            const threshold = Math.min(St.Settings.get().drag_threshold, MAX_THRESHOLD);
            if (Math.hypot(x - this._press.x, y - this._press.y) < threshold)
                return Clutter.EVENT_PROPAGATE;
            this._beginDrag();
        }
        this._movePlate(x - this._press.x);
        return Clutter.EVENT_STOP;
    }

    _beginDrag() {
        const {plate} = this._press;
        this._deck.dropPress();
        this._centers = this._deck.plates.map(({actor}) => {
            const rect = actor.get_transformed_extents();
            return rect.origin.x + rect.size.width / 2;
        });
        this._targetIndex = plate.index;
        const duration = this._settings.get_int('animation-duration');
        for (const other of this._deck.plates)
            other.slideTime = duration;
        plate.alpha = this._settings.get_int('drag-opacity') / 100;
        plate.actor.get_parent().set_child_above_sibling(plate.actor, null);
        plate.title.get_parent().set_child_above_sibling(plate.title, null);
        global.display.set_cursor(Meta.Cursor.DND_IN_DRAG);
    }

    _movePlate(deltaX) {
        const {plate} = this._press;
        const place = this._placeAt(this._centers[plate.index] + deltaX);
        plate.slide = plate.slideGoal = place - plate.index;
        const target = Math.round(place);
        if (target !== this._targetIndex) {
            this._targetIndex = target;
            this._shiftNeighbours();
        }
        this._deck._pose();
        this._deck._wake();
    }

    /** Rechnet eine Bildschirmstelle in einen Platz um, auch zwischen zwei Plätzen (z. B. 2,4). */
    _placeAt(x) {
        const centers = this._centers;
        const last = centers.length - 1;
        if (x <= centers[0])
            return 0;
        if (x >= centers[last])
            return last;
        const right = centers.findIndex(center => center > x);
        const left = right - 1;
        return left + (x - centers[left]) / (centers[right] - centers[left]);
    }

    /** Nachbarn rücken auf, damit am Zielplatz eine Lücke entsteht. */
    _shiftNeighbours() {
        const source = this._press.plate.index;
        const target = this._targetIndex;
        for (const plate of this._deck.plates) {
            if (plate.index === source)
                continue;
            if (plate.index > source && plate.index <= target)
                plate.slideGoal = -1;
            else if (plate.index < source && plate.index >= target)
                plate.slideGoal = 1;
            else
                plate.slideGoal = 0;
        }
    }

    _onRelease() {
        if (!this._centers) {
            this._forget();
            return Clutter.EVENT_PROPAGATE;
        }
        const {plate} = this._press;
        const target = this._targetIndex;
        const {plates} = this._deck;
        const places = new Map(plates.map(({workspace, index, slide}) => [workspace, index + slide]));
        this._forget();
        if (target !== plate.index)
            global.workspace_manager.reorder_workspace(plate.workspace, target);

        // Launch Deck hat den Inhalt schon umgeräumt. Jede Fläche gleitet von ihrer sichtbaren Stelle auf ihren Platz.
        for (const other of plates) {
            other.slide = places.get(other.workspace) - other.index;
            other.slideGoal = 0;
        }
        this._deck._pose();
        this._deck._wake();
        return Clutter.EVENT_STOP;
    }

    _cancel() {
        if (this._centers) {
            for (const plate of this._deck.plates)
                plate.slideGoal = 0;
            this._deck._wake();
        }
        this._forget();
    }

    /** Vergisst den laufenden Zug, ohne die Flächen zu bewegen. */
    _forget() {
        if (this._centers) {
            this._press.plate.alpha = 1;
            global.display.set_cursor(Meta.Cursor.DEFAULT);
        }
        this._press = null;
        this._centers = null;
    }
}
