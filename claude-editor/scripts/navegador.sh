# Usa o Chromium já instalado no ambiente do Claude na nuvem; no seu computador
# as ferramentas baixam o próprio navegador.
CHROME=""
for c in /opt/pw-browsers/chromium_headless_shell /opt/pw-browsers/chromium; do
  if [ -x "$c" ] && [ -f "$c" ]; then CHROME="$c"; break; fi
done
