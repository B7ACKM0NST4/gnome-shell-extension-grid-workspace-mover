#!/usr/bin/env bash
# Übernimmt geänderte Texte aus dem Code in die Vorlage und alle Übersetzungen.
# Danach die neuen Texte in po/*.po übersetzen und scripts/build.sh ausführen.
set -euo pipefail
cd "$(dirname "$0")/.."

template=po/grid-workspace-mover.pot
# Ohne Fundstellen, sonst ändert jede verschobene Codezeile alle Dateien in po/.
xgettext --from-code=UTF-8 --language=JavaScript -k_ --no-location \
    --package-name=grid-workspace-mover -o "$template" \
    src/prefs.js src/preferences/*.js
# xgettext lässt den Zeichensatz offen, msgmerge braucht ihn aber.
sed -i 's/charset=CHARSET/charset=UTF-8/' "$template"
for file in po/*.po; do
    msgmerge --quiet --update --backup=none --no-location "$file" "$template"
done
