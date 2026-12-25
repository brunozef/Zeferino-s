#!/usr/bin/env bash
# Instala tudo que o editor usa. Pode rodar de novo sem problema.
set -euo pipefail
cd "$(dirname "$0")/.."

command -v ffmpeg >/dev/null || { echo "Falta o FFmpeg (Mac: brew install ffmpeg | Linux: apt-get install ffmpeg)"; exit 1; }
[ -d node_modules ] || npm ci

if [ ! -x .venv/bin/whisper ] || [ ! -x .venv/bin/yt-dlp ]; then
  if command -v uv >/dev/null; then
    uv venv -q --allow-existing .venv
    uv pip install -q --python .venv/bin/python yt-dlp openai-whisper
  else
    python3 -m venv .venv
    .venv/bin/pip install -q yt-dlp openai-whisper
  fi
fi

# O HyperFrames só enxerga arquivos de dentro do projeto dele.
for p in hyperframes/*/; do
  mkdir -p "$p/assets"
  cp ../fonts/pagella-regular.woff ../fonts/pagella-italic.woff ../fonts/inter-500.woff \
     ../content-machine/assets/logo_stacked_transparent.png node_modules/gsap/dist/gsap.min.js "$p/assets/"
done
echo "Editor pronto."
