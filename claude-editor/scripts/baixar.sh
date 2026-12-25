#!/usr/bin/env bash
# Uso: scripts/baixar.sh URL   -> GERAL/referencias/
# Só para estudar estilo ou para vídeos que você tem direito de usar.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p GERAL/referencias
.venv/bin/yt-dlp -f "bv*[height<=1080]+ba/b" --merge-output-format mp4 --restrict-filenames \
  -o "GERAL/referencias/%(title).60s-%(id)s.%(ext)s" "${1:?Uso: scripts/baixar.sh URL}"
