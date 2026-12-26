# Grid Workspace Mover

[English version](README.md)

GNOME-Extension, mit der du deine Arbeitsflächen direkt in der Aktivitäten-Übersicht (App-Raster) per Drag and Drop verschiebst.

- **Ziehen:** Arbeitsfläche mit der linken Maustaste nach links oder rechts ziehen und loslassen.
- **Abbrechen:** während des Ziehens `Esc` drücken.
- **Klicken:** funktioniert wie gewohnt und wechselt zur Arbeitsfläche oder zum Fenster.
- **Launch Deck:** Ist das Startmenü „Launch Deck“ eingeschaltet, lassen sich die Arbeitsflächen auch dort verschieben, auch am Namensschild. Ohne eingestellte Zusatztaste zieht man mit gedrückter Strg-Taste stattdessen einzelne Fenster.

Der Aufbau des Projekts steht in der [englischen Fassung](README.md#project-structure).

## Voraussetzung

GNOME Shell 46, zum Bauen außerdem das Paket `gettext` und `glib-compile-schemas`.

## Installation

Im Projektordner ausführen:

```bash
./scripts/build.sh
ln -s "$PWD/src" ~/.local/share/gnome-shell/extensions/grid-workspace-mover@andi.local
```

Danach einmal ab- und wieder anmelden, dann einschalten:

```bash
gnome-extensions enable grid-workspace-mover@andi.local
```

## Einstellungen

```bash
gnome-extensions prefs grid-workspace-mover@andi.local
```

Änderungen gelten sofort.

- **Zusatztaste:** Ziehen nur mit gedrückter Taste (Strg, Alt oder Umschalt)
- **Deckkraft beim Ziehen** und **Animationsdauer**
- **Esc schließt die Übersicht sofort:** ohne Umweg über die Fensteransicht (Standard: aus)
- **Exportieren, Importieren** (JSON-Datei) und **Zurücksetzen**

## Sprachen

Die Extension zeigt ihre Texte in der Sprache des Systems, sonst auf Englisch. Die Übersetzungen wurden mit KI erstellt und noch nicht von Muttersprachlern geprüft.

## Lizenz

[GNU General Public License, Version 3](LICENSE) oder neuer (`GPL-3.0-or-later`)
