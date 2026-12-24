# Scripts de tratamento desta produção

Guardados como registro do que foi feito. Rodam a partir de uma pasta de trabalho com `drive/` (originais),
`proc/` (intermediários), `models/` (modelos ONNX) e `an/` (prévias); os caminhos são relativos a ela.

| Script | O que faz |
| --- | --- |
| `clean.py` | remove textos, selos e logotipo aplicados sobre as fotos (LaMa) |
| `matte.py` | máscara de recorte (rembg / ISNet) |
| `sr.py` | ampliação 2× (Real-ESRGAN) |
| `cut.py` | só até a versão 2: separa os dois copos do brinde, corrige bordas e espuma |
| `vec.py` | redesenha a logo em curvas (potrace), em 31 peças |
| `sfx.py` | música + efeitos sintetizados → `trilha.m4a` (argumento: pasta pública da produção) |
| `objetos3d.py` | modela e renderiza tampinha, garrafa e barril (`python objetos3d.py tampa PASTA 26`, `garrafa 1 SAIDA`, `garrafa 0 SAIDA`, `barril SAIDA`); requer `bpy` 5.2 e as texturas `cap.png` e `brasa.png` |
| `cordel.py` | desenha casario, mandacaru, morros, raios e padrão geométrico (rodar na raiz do repositório) |
| `placa.py` | só até a versão 2: monta a cena 4: copos da foto sobre o fim de tarde, com e sem recorte |
| `copos3d.py` | copo com cerveja, brinde animado e balde de gelo (`python copos3d.py copo SAIDA`, `brinde PASTA 10,11,…,40` e, com `respingo` no fim, só o líquido, `balde SAIDA`); usa `objetos3d.py`; `SP` = amostras, `PCT` = escala |
