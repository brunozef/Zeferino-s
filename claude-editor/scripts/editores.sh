#!/usr/bin/env bash
# Prepara e roda os editores das skills openfilm e openchatcut.
#   scripts/editores.sh openfilm <comando...>   ex.: openfilm film render (rode na pasta do filme)
#   scripts/editores.sh openchatcut             liga o editor em http://localhost:5199 (Ctrl+C para parar)
set -euo pipefail
raiz="$(cd "$(dirname "$0")/.." && pwd)"
case "${1:-}" in
  openfilm)
    shift
    # Na nuvem o OpenFilm não consegue baixar o navegador dele: usa o Chromium que já vem instalado.
    if [ -e /opt/pw-browsers/chromium_headless_shell ]; then
      pw="$raiz/node_modules/.cache/openfilm-navegador"; mkdir -p "$pw"
      core="$(npx -y -p openfilm@latest sh -c 'dirname "$(dirname "$(readlink -f "$(command -v openfilm)")")"')/../playwright-core/browsers.json"
      rev="$(node -p "require(process.argv[1]).browsers.find(b=>b.name==='chromium-headless-shell').revision" "$(readlink -f "$core")")"
      ln -sfn "$(readlink -f "$(dirname "$(readlink -f /opt/pw-browsers/chromium_headless_shell)")/..")" "$pw/chromium_headless_shell-$rev"
      export PLAYWRIGHT_BROWSERS_PATH="$pw"
    fi
    exec npx -y openfilm@latest "$@" ;;
  openchatcut)
    app="$raiz/node_modules/.cache/openchatcut"
    if [ ! -d "$app/node_modules" ]; then
      [ -d "$app" ] || git clone -q --depth 1 https://github.com/0xsline/OpenChatCut "$app"
      # O lockfile deles aponta para um espelho; o registro oficial tem os mesmos pacotes (mesmo hash).
      sed -i.bak 's#https://registry.npmmirror.com/#https://registry.npmjs.org/#g' "$app/package-lock.json"
      (cd "$app" && ONNXRUNTIME_NODE_INSTALL=skip npm install --no-audit --no-fund)
    fi
    cd "$app" && exec npm run dev ;;
  *) sed -n 2,4p "$0"; exit 1 ;;
esac
