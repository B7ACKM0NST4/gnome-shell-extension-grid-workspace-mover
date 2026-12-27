# Grid Workspace Mover

[English version](README.md)

GNOME-Extension, mit der du deine Arbeitsflächen direkt in der Aktivitäten-Übersicht (App-Raster) per Drag and Drop verschiebst.

**Kompatibel mit Launch Deck:** funktioniert auch im eigenständigen Startmenü „Launch Deck“, das aber nicht nötig ist.

**Verfügbar in 14 Sprachen:** Englisch, Deutsch, Französisch, Spanisch, Italienisch, Niederländisch, Polnisch, Portugiesisch (Brasilien), Ukrainisch, Türkisch, Tschechisch, Schwedisch, Japanisch und Chinesisch (vereinfacht).

## So funktioniert es

**1. App-Raster öffnen.** Oben stehen deine Arbeitsflächen. Hier liegt das Terminal auf der ersten, der Taschenrechner auf der zweiten und die Uhr auf der dritten.

![Drei Arbeitsflächen nebeneinander: Terminal, Taschenrechner, Uhr](screenshots/Screenshot_1.png)

**2. Arbeitsfläche ziehen.** Linke Maustaste gedrückt halten und die Maus bewegen. Die Fläche mit dem Taschenrechner wird durchsichtig und folgt dem Mauszeiger nach links.

![Die Fläche mit dem Taschenrechner ist durchsichtig und wird nach links über die Fläche mit dem Terminal gezogen](screenshots/Screenshot_2.png)

**3. Die anderen machen Platz.** Die Fläche mit dem Terminal ist auf den zweiten Platz gerückt. Nach dem Loslassen bleibt der Taschenrechner auf dem ersten.

![Neue Reihenfolge: Taschenrechner, Terminal, Uhr](screenshots/Screenshot_3.png)

## Bedienung

- **Ziehen:** Arbeitsfläche mit der linken Maustaste nach links oder rechts ziehen und loslassen.
- **Abbrechen:** während des Ziehens `Esc` drücken.
- **Klicken:** funktioniert wie gewohnt und wechselt zur Arbeitsfläche oder zum Fenster.
- **Launch Deck (optional):** Ist das eigenständige Startmenü „Launch Deck“ eingeschaltet, lassen sich die Arbeitsflächen auch dort verschieben, auch am Namensschild. Ohne eingestellte Zusatztaste zieht man mit gedrückter Strg-Taste stattdessen einzelne Fenster.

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

Das Fenster hat drei Tabs. Änderungen gelten sofort.

### Einstellungen

- **Zusatztaste:** Ziehen nur mit gedrückter Taste (Strg, Alt oder Umschalt)
- **Deckkraft beim Ziehen** und **Animationsdauer**
- **Esc schließt die Übersicht sofort:** ohne Umweg über die Fensteransicht (Standard: aus)
- **Exportieren, Importieren** (JSON-Datei) und **Zurücksetzen**; gespeicherte Profile bleiben dabei unverändert

### Profile

Speichert alle aktuellen Einstellungen unter einem Namen. Profile lassen sich später laden oder löschen. Speichern unter einem vorhandenen Namen ersetzt das Profil.

### Info

Version, Entwickler, kompatible Extensions und Links zu [GitHub](https://github.com/B7ACKM0NST4) und [Discord](https://discord.gg/Je5MWwAkPY).

## Sprachen

Die Extension zeigt ihre Texte in der Sprache des Systems, sonst auf Englisch. Die Übersetzungen wurden mit KI erstellt und noch nicht von Muttersprachlern geprüft.

## Lizenz

[GNU General Public License, Version 3](LICENSE) oder neuer (`GPL-3.0-or-later`)
