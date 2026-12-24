# Scripts de tratamento desta produção

Guardados como registro do que foi feito. Rodam a partir de uma pasta de trabalho com `drive/` (originais),
`proc/` (intermediários), `models/` (modelos ONNX) e `an/` (prévias); os caminhos são relativos a ela.

| Script | O que faz |
| --- | --- |
| `clean.py` | remove textos, selos e logotipo aplicados sobre as fotos (LaMa) |
| `matte.py` | máscara de recorte (rembg / ISNet) |
| `sr.py` | ampliação 2× (Real-ESRGAN) |
| `cut.py` | separa os dois copos do brinde, corrige bordas e espuma |
| `vec.py` | redesenha a logo em curvas (potrace), em 31 peças |
| `sfx.py` | música + efeitos sintetizados → `trilha.m4a` (argumento: pasta pública da produção) |
