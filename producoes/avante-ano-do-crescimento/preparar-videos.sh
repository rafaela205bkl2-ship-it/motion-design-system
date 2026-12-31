#!/usr/bin/env bash
# Recria os clipes desta produção a partir dos originais do Drive (HDR 4K → SDR, recorte e trecho).
# Uso: bash producoes/avante-ano-do-crescimento/preparar-videos.sh <pasta com os IMG_*.MOV>
# Os clipes não são versionados: mostram pessoas da igreja, inclusive crianças.
set -euo pipefail
ORIG=$(cd "$1" && pwd)
DEST=$(cd "$(dirname "$0")/../.." && pwd)/public/producoes/avante-ano-do-crescimento/videos
mkdir -p "$DEST"
COR="zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0:peak=5,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
# nome original início(s) duração(s) velocidade recorte tamanho
while read -r nome orig ini dur vel corte tam; do
  ffmpeg -nostdin -v error -y -ss "$ini" -t "$dur" -i "$ORIG/$orig.MOV" -an \
    -vf "crop=$corte,scale=$tam:flags=area,$COR,setpts=PTS/$vel,fps=30" \
    -c:v libx264 -crf 19 -g 15 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
    -movflags +faststart "$DEST/$nome.mp4"
  echo "ok $nome"
done <<'LISTA'
louvor-braco IMG_6330 5.6 2.6 0.65 iw:ih:0:0 1080:1920
oracao IMG_6315 3.0 2.6 0.65 iw:ih:0:0 1080:1920
abraco-porta IMG_6334 2.6 2.7 1 iw:iw/0.92:0:ih*0.60-oh/2 920:1000
abraco-salao IMG_6393 0.0 3.6 1 ih*0.92:ih:iw*0.47-ow/2:0 920:1000
beijo IMG_6391 0.9 2.6 1 ih*0.92:ih:iw*0.50-ow/2:0 920:1000
beijo-casal IMG_6392 0.3 1.9 1 ih*0.92:ih:iw*0.47-ow/2:0 920:1000
tchau-casal IMG_6389 1.0 2.9 1 ih*0.92:ih:iw*0.46-ow/2:0 920:1000
tchau-irmas IMG_6388 1.1 2.5 1 ih*0.92:ih:iw*0.51-ow/2:0 920:1000
joia IMG_6390 0.0 2.8 1 ih*0.92:ih:iw*0.47-ow/2:0 920:1000
livreto IMG_6387 0.6 3.0 1 ih*0.92:ih:iw*0.56-ow/2:0 920:1000
maos-erguidas IMG_6377 0.1 2.9 0.7 ih*1.614:ih:iw*0.51-ow/2:0 920:570
bencao IMG_6384 4.6 3.2 0.8 ih*1.614:ih:iw*0.42-ow/2:0 920:570
LISTA
