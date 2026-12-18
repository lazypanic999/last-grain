#!/usr/bin/env bash
# Oyunda kullanılan repoları tools/ altına indirir ve earshot'u kurar.
set -e
cd "$(dirname "$0")"
clone() { [ -d "$2" ] || git clone --depth 1 "$1" "$2"; }
clone https://github.com/patch-gg/pixelfx.git   pixelfx
clone https://github.com/Leonxlnx/earshot.git   earshot
clone https://github.com/m4bwav/sfxwright.git   sfxwright
clone https://github.com/nexu-io/opengame.git   opengame
clone https://github.com/WordPress/openverse.git openverse
python3 -m pip install -e ./earshot || python3 -m pip install --break-system-packages -e ./earshot
echo "Hazır. Ses: earshot make --sound <id> -o ../sfx/x.mp3 | İşleme: python3 sfxwright/skills/sfxwright/scripts/sfx.py --help"
