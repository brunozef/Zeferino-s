#!/usr/bin/env bash
# Uso: scripts/folha.sh VIDEO   -> VIDEO.folha.jpg, uma imagem por segundo (até 40)
set -euo pipefail
v="${1:?Uso: scripts/folha.sh VIDEO}"
ffmpeg -v error -y -i "$v" -vf "fps=1,scale=216:-2,tile=8x5" -frames:v 1 "${v%.*}.folha.jpg"
echo "${v%.*}.folha.jpg"
