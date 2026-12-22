# Render 3D da bata (Blender em Python)

Requer Python 3.13 com `bpy numpy scipy opencv-python-headless` e ffmpeg. Rode numa pasta de trabalho
com estes arquivos e a foto como `foto.jpg`; `simall.sh` espera o Python em `../bl/bin/python`.

1. `prep.py 16 mesh.npz`: malha e texturas a partir da foto
2. `ruido.py`: parede e máscara da troca de tecido
3. `simall.sh mesh.npz H`: simulação do tecido em 4 trechos → `simH.npy`
4. `node shot.js`: logo do cenário (`logo.html` → `logo.png`; precisa de `mont.ttf`, a Montserrat do Google Fonts)
5. `placa.py`: fumaça extraída da imagem de abertura (`abertura.jpg`) → `placa.png`, `dens.png`
6. `ABRE=1 cena.py simH.npy mesh.npz fina 810 4 0-98`: abertura com manequim (PNG com transparência)
7. `cena.py simH.npy mesh.npz fin3 810 4 98-450`: cenário verde
8. `pos.py fina fin3 pos simH.npy mesh.npz 0-450`: composição, fumaça, transição e acabamento em 1080x1920
9. `trilha.py trilha.mp3`: trilha épica original sintetizada

Movimento: `alvo.py`. Câmera: `cam.py`. Luz, manequim e tecido: `cena.py`.
