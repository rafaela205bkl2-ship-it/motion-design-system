# Briefing — Vigília UMADSAL — Vagas Esgotadas

## Objetivo
- Comunicar, com humor cristão e linguagem de publicidade, que as **1.000 vagas da vigília esgotaram em 4 horas**.
- Ação esperada: compartilhar / engajar; reforçar a marca da vigília.

## Público e canal
- Jovens da UMADSAL. Instagram Reels e Stories.
- Formato: **9:16 (1080×1920)**, MP4, até 60 s (entregue: 59,9 s).

## Estilo
- Estilo da biblioteca: `vibrante` (ritmo), com a **paleta e fontes da identidade oficial** (`identidade.ts`).
- Cores (pasta IDENTIDADE): `#271D1B`, `#4C362B`, `#FEECD4`, dourado `#83663A`; cobre do letreiro e da árvore `#A97B61` / `#7C5644`.
- Fontes (pasta FONTES): **Rennes** (letreiro, títulos) e **Helvetica Neue** Black/Bold/Medium (apoio).
  - Helvetica Neue não veio em arquivo (só o print com os nomes) → substituída por **Inter** 900/700/500.
  - Rennes "Personal Use IV" não tem acentos → acentos sintéticos da biblioteca (`AccentedText`).
- Grafismos: fundo base oficial (brilho + árvore em meio-tom), árvore em meio-tom (IMG_0529), retícula, logo vetorial (PDF) e letreiro cobre (umadsal.PNG).
- Evitar: paletas fora da identidade (as cores de Instagram/WhatsApp só aparecem dentro dos próprios ícones/interfaces), "animação cristã genérica".

## Duração e ritmo
- Duração = locução (59,9 s). 18 cenas, cortes nas pausas da fala; ritmo denso (1,5–6 s por cena).
- Desvio consciente do MASTER_STYLE_GUIDE pedido pelo briefing: zooms agressivos, tremores e cortes por impacto (mais de um corte seco).

## Áudio
- Locução original (Drive/ÁUDIO) — preservada; só 0,7 s de silêncio inicial aparados, nenhuma pausa interna cortada.
- Trilha: "Fundo Musical Corinho de fogo" (Drive/TRILHA DE FUNDO), ~129 BPM, ~16 LU abaixo da voz, fade de 1,5 s no fim.
- Efeitos sintetizados (`npm run gerar-sfx`), baixos e só nos acentos (impactos, notificações, carimbos, toque de telefone).

## Materiais entregues
| Arquivo | Onde está | Uso |
| --- | --- | --- |
| locucao.m4a | public/producoes/vigilia-umadsal/audio/ | voz (base narrativa) |
| trilha.mp3 | idem | trilha (primeiros 61 s da faixa do Drive) |
| fundo-base.jpg, arvore.png, umadsal-letreiro.png | …/imagens/ | identidade |
| img5350.jpg | …/imagens/ | close de reação ("eu não entendi") |
| perfil-instagram.jpg | …/imagens/ | print real do perfil, dentro do celular (cena 3) |
| post-vigilia.jpg | …/imagens/ | publicação real da vigília, dentro do card (cena 7) |
| pastor-rafael.jpg | …/imagens/ | foto do pastor Rafael na conversa (cenas 14–15) |
| galera-joga, danca-paleto, cabelo, mao-pra-cima (.mp4) | …/videos/ | vídeos da galera (Drive/Conteúdo pra usar) |
| rennes.otf | …/fontes/ | fonte do letreiro |
| logo | src/producoes/vigilia-umadsal/marca/logoPaths.ts | vetor do "umadsal logo.pdf" |

## Direitos
- [x] Materiais fornecidos pela dona do projeto no Drive.
- [ ] **Rennes é "Personal Use"**: para uso público/comercial, confirmar a licença com o autor da fonte.
- Instagram e WhatsApp aparecem como elementos narrativos (citados na fala), sem sugerir patrocínio.
