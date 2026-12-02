#!/bin/bash
# Copia os quadros renderizados (3d/render/<plano>/q_XXXX.png) para public/ em JPEG q95
# (o manto, com transparência, segue em PNG). Só converte o que ainda não existe.
AQUI=$(cd "$(dirname "$0")" && pwd)
PUB="$AQUI/../../../public/producoes/vinho-sao-jorge/planos"
for d in "$AQUI"/render/p*/; do
  p=$(basename "$d"); mkdir -p "$PUB/$p"
  for f in "$d"q_*.png; do
    [ -e "$f" ] || continue
    b=$(basename "$f" .png)
    if [ "$p" = "p05_manto" ]; then
      [ -e "$PUB/$p/$b.png" ] || cp "$f" "$PUB/$p/$b.png"
    else
      [ -e "$PUB/$p/$b.jpg" ] || python3 -I -c "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=95, subsampling=0)" "$f" "$PUB/$p/$b.jpg"
    fi
  done
done
echo publicado
