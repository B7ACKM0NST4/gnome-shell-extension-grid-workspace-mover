#!/usr/bin/env bash
# Kompiliert das Schema der Einstellungen und die Übersetzungen nach src/, wo
# GNOME sie sucht. Die Ergebnisse werden nicht committet, deshalb nach jedem
# Auschecken und nach jeder Änderung an Schema oder Texten einmal ausführen.
set -euo pipefail
cd "$(dirname "$0")/.."

domain=grid-workspace-mover
glib-compile-schemas --strict src/schemas/
while read -r lang; do
    [[ -z "$lang" || "$lang" == \#* ]] && continue
    target="src/locale/$lang/LC_MESSAGES"
    mkdir -p "$target"
    msgfmt --check --output-file="$target/$domain.mo" "po/$lang.po"
done < po/LINGUAS
echo "Built settings schema and translations in src/."
