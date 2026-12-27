# Grid Workspace Mover

[English version](README.md)

GNOME-Extension, mit der du deine Arbeitsflächen direkt in der Aktivitäten-Übersicht (App-Raster) per Drag and Drop verschiebst.

**Kompatibel mit Launch Deck:** funktioniert auch im eigenständigen Startmenü „Launch Deck“, das aber nicht nötig ist.

**Verfügbar in 14 Sprachen:** Englisch, Deutsch, Französisch, Spanisch, Italienisch, Niederländisch, Polnisch, Portugiesisch (Brasilien), Ukrainisch, Türkisch, Tschechisch, Schwedisch, Japanisch und Chinesisch (vereinfacht).

## So funktioniert es

![Die Fläche mit dem Taschenrechner wird auf den ersten Platz und wieder zurück gezogen, die Fläche mit dem Terminal macht jeweils Platz](screenshots/grid-workspace-mover-demo.gif)

1. **App-Raster öffnen.** Oben stehen deine Arbeitsflächen.
2. **Arbeitsfläche ziehen.** Linke Maustaste gedrückt halten und die Maus bewegen. Die Fläche wird durchsichtig und folgt dem Mauszeiger.
3. **Die anderen machen Platz.** Nach dem Loslassen bleibt die Fläche an ihrem neuen Platz.

## Bedienung

- **Ziehen:** Arbeitsfläche mit der linken Maustaste nach links oder rechts ziehen und loslassen.
- **Einzelnes Programm verschieben:** `Alt` gedrückt halten und ein Fenster auf eine andere Arbeitsfläche ziehen. Die Taste lässt sich in den Einstellungen ändern oder abschalten.
- **Abbrechen:** während des Ziehens `Esc` drücken.
- **Klicken:** funktioniert wie gewohnt und wechselt zur Arbeitsfläche oder zum Fenster.
- **Launch Deck (optional):** Ist das eigenständige Startmenü „Launch Deck“ eingeschaltet, lassen sich die Arbeitsflächen auch dort verschieben, auch am Namensschild. Einzelne Fenster zieht man dort mit derselben Taste wie im App-Raster (Standard: `Alt`). Ohne eingestellte Zusatztaste geht es zusätzlich mit `Strg`. In den Einstellungen von Launch Deck lassen sich die Rollen vertauschen.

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
- **Einzelne Programme verschieben:** Taste zum Ziehen eines einzelnen Fensters im App-Raster und im Launch Deck (Standard: Alt, abschaltbar). Sind beide Tasten gleich, verschiebt sie die Arbeitsfläche, und Fenster zieht man ohne Taste.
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
