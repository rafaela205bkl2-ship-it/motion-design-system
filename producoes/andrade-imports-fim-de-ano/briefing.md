# Briefing — Andrade Imports Fim de Ano

- **Objetivo:** animar a arte da promoção (camisa Chelsea 26/27, R$ 149,00) com giro 360 da camisa.
- **Canal e formato:** Story, 9:16, 12 s, 30 fps.
- **Regra principal:** só a camisa se move bastante. O resto se movimenta na montagem e depois fica parado para leitura.

## Linha do tempo
| Tempo | O que acontece |
| --- | --- |
| 0–2,8 s | estádio escuro, refletores ligam, camisa em contraluz vira de costas para frente; logo e título entram |
| 2,8 s | virada da música: varredura de luz, tudo acende |
| 2,95–4,3 s | painel de preço, preço e informações entram |
| 3,9–9,3 s | giro 360 completo, com os textos parados |
| 9,6–11 s | reflexo único no título e no preço |
| 11–12 s | arte final parada |

## Como refazer
1. Trocar a arte em `fontes/arte.jpg` e ajustar `src/producoes/andrade-imports-fim-de-ano/modelo-camisa.json` (contorno e malha).
2. Gerar as camadas e texturas (requer numpy, scipy e opencv-python-headless):
   ```bash
   python3 producoes/andrade-imports-fim-de-ano/preparar_camadas.py
   ```
3. Renderizar (sai sem áudio; a trilha é mixada depois com ffmpeg):
   ```bash
   npx remotion render andrade-imports-fim-de-ano-9x16 out/andrade-fim-de-ano-story.mp4 --gl=swangle
   ```
