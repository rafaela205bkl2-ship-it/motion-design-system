# Render 3D da bata (Blender em Python)

Requer Python 3.13 com `bpy numpy scipy opencv-python-headless` e ffmpeg. Rode numa pasta de trabalho
com estes arquivos e a foto como `foto.jpg`; `simall.sh` espera o Python em `../bl/bin/python`.

1. `prep.py 16 mesh.npz`: malha e texturas a partir da foto
2. `ruido.py`: parede e máscara da troca de tecido
3. `simall.sh mesh.npz H`: simulação do tecido em 4 trechos → `simH.npy`
4. `node shot.js`: logo do cenário (`logo.html` → `logo.png`; precisa de `mont.ttf`, a Montserrat do Google Fonts)
5. `cena.py simH.npy mesh.npz fin 810 4 0-450`: quadros PNG
6. `pos.py fin pos simH.npy mesh.npz 0-450`: fumaça, brilho, vinheta e grão em 1080x1920
7. `trilha.py trilha.mp3`: trilha original sintetizada

Movimento: `alvo.py`. Câmera, tempo e revelação: `cam.py`. Luz e tecidos: `cena.py`.
