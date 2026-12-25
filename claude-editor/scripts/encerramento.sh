#!/usr/bin/env bash
# Renderiza a cartela final (HyperFrames) para GERAL/encerramento.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
. scripts/navegador.sh
export HYPERFRAMES_NO_TELEMETRY=1
[ -n "$CHROME" ] && export HYPERFRAMES_BROWSER_PATH="$CHROME"
npx hyperframes render hyperframes/encerramento -o "$PWD/GERAL/encerramento.mp4" --fps 30 --strict
