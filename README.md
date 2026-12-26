# Grid Workspace Mover

[Deutsche Fassung](README.de.md)

A GNOME Shell extension that lets you rearrange your workspaces by drag and drop, right in the Activities Overview (app grid).

- **Drag:** hold the left mouse button on a workspace, move it left or right, and release.
- **Cancel:** press `Esc` while dragging.
- **Click:** works as usual and switches to the workspace or window.
- **Launch Deck:** if the "Launch Deck" start menu is enabled, workspaces can be moved there too, including by their name plate. If no modifier key is set, dragging with Ctrl held down moves single windows instead.

## Project structure

```text
├── src/                     The extension itself, this is what GNOME loads
│   ├── metadata.json        Name, ID and supported GNOME version
│   ├── extension.js         Entry point: enables and disables everything
│   ├── prefs.js             Entry point: settings window
│   ├── overview/            Activities Overview
│   │   ├── workspaceDrag.js     Dragging, dropping and animating a workspace
│   │   ├── dragModifier.js      Checks the modifier key
│   │   └── escapeClose.js       Esc closes the app grid directly
│   ├── launchDeck/          Support for the "Launch Deck" start menu
│   │   ├── launchDeckBridge.js  Connects while Launch Deck is running
│   │   └── launchDeckDrag.js    Dragging workspaces in Launch Deck
│   ├── preferences/         Building blocks of the settings window
│   │   ├── scaleRow.js          Slider row that ignores the mouse wheel
│   │   └── settingsFile.js      Export, import and reset settings
│   └── schemas/             Setting keys, ranges and defaults
├── po/                      Translations (source files)
├── scripts/
│   ├── build.sh                 Compiles settings schema and translations
│   └── update-translations.sh   Updates po/ after text changes
└── LICENSE
```

## Requirements

GNOME Shell 46, plus the `gettext` package and `glib-compile-schemas` for building.

## Installation

Run in the project folder:

```bash
./scripts/build.sh
ln -s "$PWD/src" ~/.local/share/gnome-shell/extensions/grid-workspace-mover@andi.local
```

Log out and back in, then enable the extension:

```bash
gnome-extensions enable grid-workspace-mover@andi.local
```

## Settings

```bash
gnome-extensions prefs grid-workspace-mover@andi.local
```

Changes take effect immediately.

- **Modifier key:** only drag while a key is held down (Ctrl, Alt or Shift)
- **Opacity while dragging** and **animation duration**
- **Esc closes the overview immediately:** skips the window view (default: off)
- **Export, import** (JSON file) and **reset**

## Translations

The extension uses the system language and falls back to English. Available: English, German, French, Spanish, Italian, Dutch, Polish, Portuguese (Brazil), Ukrainian, Turkish, Czech, Swedish, Japanese and Chinese (simplified). The translations were created with AI and have not been reviewed by native speakers yet.

To add a language, run `msginit -i po/grid-workspace-mover.pot -l <code> -o po/<code>.po`, translate the texts, add the code to `po/LINGUAS` and run `./scripts/build.sh`.

## Credits

Extending the workspace tiles through `InjectionManager` is based on [Mission WS](https://github.com/Gerry3010/mission-ws) by Gerald Hofbauer.

## License

[GNU General Public License, version 3](LICENSE) or later (`GPL-3.0-or-later`)
