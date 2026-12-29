#!/bin/sh
# Rodar antes de cada publicação: muda o endereço do CSS e do JS da versão 2,
# para o navegador não misturar HTML novo com arquivos antigos do cache.
cd "$(dirname "$0")" || exit 1
M=$(date -u +%Y%m%d%H%M%S)
for d in inicio-v2 matriculas-v2 condominios-v2; do
  sed -i -E "s#((href|src)=\"[A-Za-z0-9_-]+\.(css|js))(\?v=[0-9]+)?\"#\1?v=$M\"#g" "$d/index.html"
  sed -i -E "s#(@import url\(\"\./(tokens|base)\.css)(\?v=[0-9]+)?\"#\1?v=$M\"#" "$d/estilo.css"
done
echo "$M"
