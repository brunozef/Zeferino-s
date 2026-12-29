#!/usr/bin/env bash
# Uso: scripts/render.sh storyboards/NOME.json [--rascunho] [--vertical]
# --vertical: anúncio em 1080x1920, sai como NOME-vertical.mp4
# Final: CONCLUIDOS/NOME.mp4   Rascunho (meia resolução): GERAL/rascunhos/NOME.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
. scripts/navegador.sh
sb="${1:?Uso: scripts/render.sh storyboards/NOME.json [--rascunho]}"
nome="$(basename "$sb" .json)"
rascunho=; vertical=
for a in "${@:2}"; do case "$a" in --rascunho) rascunho=1 ;; --vertical) vertical=1 ;; *) echo "Opção desconhecida: $a"; exit 1 ;; esac; done
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
if [ -n "$vertical" ]; then
  nome="$nome-vertical"
  node -e 'const f=require("fs");f.writeFileSync(process.argv[2],JSON.stringify({...JSON.parse(f.readFileSync(process.argv[1])),vertical:true}))' "$sb" "$tmp/p.json"
  sb="$tmp/p.json"
fi
comp="$(node -p "JSON.parse(require('fs').readFileSync(process.argv[1])).formato || 'Reel'" "$sb")"
args=(--props="$sb" --public-dir=GERAL --codec=h264)
[ -n "$CHROME" ] && args+=(--browser-executable="$CHROME")
if [ -n "$rascunho" ]; then
  mkdir -p GERAL/rascunhos
  npx remotion render remotion/index.ts "$comp" "GERAL/rascunhos/$nome.mp4" "${args[@]}" --scale=0.5 --crf=28
  echo "Rascunho: GERAL/rascunhos/$nome.mp4"
else
  npx remotion render remotion/index.ts "$comp" "$tmp/v.mp4" "${args[@]}" --crf=18
  # Volume padrão de redes sociais (-14 LUFS); vídeo sem som passa direto.
  if ffmpeg -hide_banner -i "$tmp/v.mp4" -af volumedetect -vn -f null - 2>&1 | grep -qE 'mean_volume: -(9[0-9]|inf)'; then
    ffmpeg -v error -y -i "$tmp/v.mp4" -c copy -movflags +faststart "CONCLUIDOS/$nome.mp4"
  else
    lufs="$(ffmpeg -hide_banner -i "$tmp/v.mp4" -vn -af ebur128 -f null - 2>&1 | grep ' I:' | tail -1 | grep -oE -- '-[0-9.]+')"
    ganho="$(node -p "(-14.3 - ($lufs)).toFixed(2)")"
    ffmpeg -v error -y -i "$tmp/v.mp4" -c:v copy -af "volume=${ganho}dB,alimiter=limit=0.84:level=false" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "CONCLUIDOS/$nome.mp4"
  fi
  echo "Pronto: CONCLUIDOS/$nome.mp4"
fi
