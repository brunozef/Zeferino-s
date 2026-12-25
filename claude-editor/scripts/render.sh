#!/usr/bin/env bash
# Uso: scripts/render.sh storyboards/NOME.json [--rascunho]
# Final: CONCLUIDOS/NOME.mp4   Rascunho (meia resolução): GERAL/rascunhos/NOME.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
. scripts/navegador.sh
sb="${1:?Uso: scripts/render.sh storyboards/NOME.json [--rascunho]}"
nome="$(basename "$sb" .json)"
comp="$(node -p "JSON.parse(require('fs').readFileSync(process.argv[1])).formato || 'Reel'" "$sb")"
args=(--props="$sb" --public-dir=GERAL --codec=h264)
[ -n "$CHROME" ] && args+=(--browser-executable="$CHROME")
if [ "${2:-}" = "--rascunho" ]; then
  mkdir -p GERAL/rascunhos
  npx remotion render remotion/index.ts "$comp" "GERAL/rascunhos/$nome.mp4" "${args[@]}" --scale=0.5 --crf=28
  echo "Rascunho: GERAL/rascunhos/$nome.mp4"
else
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  npx remotion render remotion/index.ts "$comp" "$tmp/v.mp4" "${args[@]}" --crf=18
  # Volume padrão de redes sociais (-14 LUFS); vídeo sem som passa direto.
  if ffmpeg -hide_banner -i "$tmp/v.mp4" -af volumedetect -vn -f null - 2>&1 | grep -qE 'mean_volume: -(9[0-9]|inf)'; then
    ffmpeg -v error -y -i "$tmp/v.mp4" -c copy -movflags +faststart "CONCLUIDOS/$nome.mp4"
  else
    ffmpeg -v error -y -i "$tmp/v.mp4" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "CONCLUIDOS/$nome.mp4"
  fi
  echo "Pronto: CONCLUIDOS/$nome.mp4"
fi
