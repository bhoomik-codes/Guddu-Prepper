#!/usr/bin/env bash
set -euo pipefail
bundle=$(mktemp -d)
trap 'rm -rf "$bundle"' EXIT
mkdir "$bundle/Guddu-Prepper"
cp -r dist "$bundle/Guddu-Prepper/app"
cp -r README.md docs "$bundle/Guddu-Prepper/"
out="$PWD/Guddu-Prepper-web.zip"
rm -f "$out"
(cd "$bundle"; zip -qr "$out" Guddu-Prepper)
