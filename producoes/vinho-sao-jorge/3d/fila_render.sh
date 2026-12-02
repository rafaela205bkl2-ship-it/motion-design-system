#!/bin/bash
# Fila de render final (1080x1920, Cycles CPU). Uso: ./fila_render.sh p08_impacto:1:24 p11_orbita:1:48 ...
# Retoma de onde parou: quadros já existentes são pulados (render por blocos de 12 quadros).
B=/opt/blender/blender-4.5.17-linux-x64/blender
AQUI=$(cd "$(dirname "$0")" && pwd)
AMOSTRAS=${AMOSTRAS:-32}
for item in "$@"; do
  IFS=: read plano ini fim <<< "$item"
  out="$AQUI/render/$plano"; mkdir -p "$out"
  f=$ini
  while [ $f -le $fim ]; do
    g=$((f+11)); [ $g -gt $fim ] && g=$fim
    falta=0; for q in $(seq $f $g); do [ -f "$out/q_$(printf %04d $q).png" ] || falta=1; done
    if [ $falta = 1 ]; then
      t0=$(date +%s)
      $B -b --python "$AQUI/planos/$plano.py" -- --saida "$out" --ini $f --fim $g --amostras $AMOSTRAS --escala 1 > "$out/log_$f.txt" 2>&1
      echo "$plano $f-$g $(( $(date +%s)-t0 ))s" >> "$AQUI/render/tempos.txt"
    fi
    f=$((g+1))
  done
done
echo FILA_OK
