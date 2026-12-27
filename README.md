# Grid Workspace Mover

[Deutsche Fassung](README.de.md)

A GNOME Shell extension that lets you rearrange your workspaces by drag and drop, right in the Activities Overview (app grid).

**Compatible with Launch Deck:** also works in the separate "Launch Deck" start menu, which is not required.

**Available in 14 languages:** English, German, French, Spanish, Italian, Dutch, Polish, Portuguese (Brazil), Ukrainian, Turkish, Czech, Swedish, Japanese and Chinese (simplified).

## How it works

![The calculator workspace is dragged to first place and back again, the terminal workspace makes room each time](screenshots/grid-workspace-mover-demo.gif)

1. **Open the app grid.** Your workspaces are shown at the top.
2. **Drag a workspace.** Hold the left mouse button and move it. The workspace becomes transparent and follows the pointer.
3. **The others make room.** Release the button and the workspace stays in its new place.

## Controls

- **Drag:** hold the left mouse button on a workspace, move it left or right, and release.
- **Move a single program:** hold `Alt` and drag a window to another workspace. The key can be changed or turned off in the settings.
- **Cancel:** press `Esc` while dragging.
- **Click:** works as usual and switches to the workspace or window.
- **Launch Deck (optional):** if the separate "Launch Deck" start menu is enabled, workspaces can be moved there too, including by their name plate. Single windows are dragged with the same key as in the app grid (default: `Alt`). If no modifier key is set, `Ctrl` works as well. The roles can be swapped in the Launch Deck settings.

## Project structure

```text
├── src/                     The extension itself, this is what GNOME loads
│   ├── metadata.json        Name, ID and supported GNOME version
│   ├── extension.js         Entry point: enables and disables everything
│   ├── prefs.js             Entry point: settings window
│   ├── assets/              Developer logo for the Info tab
│   ├── overview/            Activities Overview
│   │   ├── workspaceDrag.js     Dragging, dropping and animating a workspace
│   │   ├── dragModifier.js      Checks the modifier key
│   │   └── escapeClose.js       Esc closes the app grid directly
│   ├── launchDeck/          Support for the "Launch Deck" start menu
│   │   ├── launchDeckBridge.js  Connects while Launch Deck is running
│   │   └── launchDeckDrag.js    Dragging workspaces in Launch Deck
│   ├── preferences/         Building blocks of the settings window
│   │   ├── scaleRow.js          Slider row that ignores the mouse wheel
│   │   ├── settingsFile.js      Export, import and reset settings
│   │   ├── profiles.js          Save, load and delete profiles
│   │   ├── profilesPage.js      Profiles tab
│   │   ├── infoPage.js          Info tab
│   │   └── widgets.js           Shared buttons and messages
│   └── schemas/             Setting keys, ranges and defaults
├── po/                      Translations (source files)
├── scripts/
│   ├── build.sh                 Compiles settings schema and translations
│   └── update-translations.sh   Updates po/ after text changes
├── screenshots/             Images for this page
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

The window has three tabs. Changes take effect immediately.

### Settings

- **Modifier key:** only drag while a key is held down (Ctrl, Alt or Shift)
- **Move single programs:** key for dragging a single window in the app grid and in Launch Deck (default: Alt, can be turned off). If both keys are the same, it moves the workspace, and windows are dragged without a key.
- **Opacity while dragging** and **animation duration**
- **Esc closes the overview immediately:** skips the window view (default: off)
- **Export, import** (JSON file) and **reset**; saved profiles are not affected

### Profiles

Save all current settings under a name, load them again later or delete them. Saving under an existing name replaces that profile.

### Info

Version, developer, compatible extensions and links to [GitHub](https://github.com/B7ACKM0NST4) and [Discord](https://discord.gg/Je5MWwAkPY).

## Translations

The extension uses the system language and falls back to English. The translations were created with AI and have not been reviewed by native speakers yet.

To add a language, run `msginit -i po/grid-workspace-mover.pot -l <code> -o po/<code>.po`, translate the texts, add the code to `po/LINGUAS` and run `./scripts/build.sh`.

## Credits

Extending the workspace tiles through `InjectionManager` is based on [Mission WS](https://github.com/Gerry3010/mission-ws) by Gerald Hofbauer.

## License

[GNU General Public License, version 3](LICENSE) or later (`GPL-3.0-or-later`)
