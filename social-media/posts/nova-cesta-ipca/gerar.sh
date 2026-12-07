#!/bin/bash
# Gera as 8 imagens (2160x2700) a partir de carrossel.html. Uso: bash gerar.sh
cd "$(dirname "$0")"; B="file:///$(pwd -W | sed 's/ /%20/g')/carrossel.html"; P=$(mktemp -d)
nomes=(Gancho "O que é peso" "Antes e depois" "A conta" "Hábitos" "No seu bolso" "Quando vale" Pergunta)
for i in 1 2 3 4 5 6 7 8; do
  "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$(cygpath -w "$P")" \
    --window-size=1080,1350 --force-device-scale-factor=2 --virtual-time-budget=8000 \
    --screenshot="$(pwd -W)/$i-8 ${nomes[$((i-1))]}.png" "$B?n=$i" 2>/dev/null
done
rm -rf "$P"
