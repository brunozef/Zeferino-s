#!/usr/bin/env bash
# Uso: scripts/transcrever.sh GERAL/video.mp4 [idioma: en|pt] [modelo: small]
# Gera GERAL/video.json (palavra por palavra, para as legendas) e GERAL/video.srt
set -euo pipefail
cd "$(dirname "$0")/.."
v="${1:?Uso: scripts/transcrever.sh GERAL/video.mp4 [idioma] [modelo]}"
extra=(); [ -n "${2:-}" ] && extra=(--language "$2")
mkdir -p modelos
.venv/bin/whisper "$v" --model "${3:-small}" --model_dir modelos --word_timestamps True \
  --fp16 False --output_format all --output_dir "$(dirname "$v")" "${extra[@]}"
