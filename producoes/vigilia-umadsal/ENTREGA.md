# Entrega — Vigília UMADSAL — Vagas Esgotadas

## Arquivo final
- `docs/demo/vigilia-umadsal-9x16.mp4`: 1080×1920, 30 fps, H.264 + AAC, 59,9 s.
- Composição: `vigilia-umadsal-9x16` (`src/producoes/vigilia-umadsal/`).

## Como gerar de novo
```bash
npx remotion render vigilia-umadsal-9x16 out/vigilia-umadsal-9x16-bruto.mp4 --concurrency=4 --timeout=120000 --crf=18
```
```bash
ffmpeg -y -i out/vigilia-umadsal-9x16-bruto.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart out/vigilia-umadsal-9x16.mp4
```
Os efeitos sonoros já ficam versionados em `public/audio/sfx/`. Para recriá-los, rode `npm run gerar-sfx`. As fontes ficam em `public/fonts` e em `public/producoes/vigilia-umadsal/fontes`, e o render funciona sem rede.

## Estrutura
| Pasta | Conteúdo |
| --- | --- |
| `producoes/vigilia-umadsal/` | briefing, roteiro (18 cenas com os tempos da fala), referências, esta entrega |
| `src/producoes/vigilia-umadsal/` | identidade (cores e fontes), tempos (sincronia com a voz), marca (logo vetorial e ícones), cenas, mixagem |
| `public/producoes/vigilia-umadsal/` | locução original, trilha, imagens da identidade, vídeos da galera, fonte Rennes |
| `src/motion/` | componentes novos da biblioteca (ver `docs/biblioteca-motion.md`) |

## Revisão
| Item | Resultado |
| --- | --- |
| Sincronia | Cada elemento entra no tempo da palavra correspondente, a partir de uma transcrição palavra a palavra. Só o silêncio inicial de 0,7 s foi aparado. |
| Identidade | Só as cores e grafismos da pasta IDENTIDADE (fundo base, árvore em meio-tom, logo do PDF, letreiro cobre). As cores do Instagram e do WhatsApp aparecem só dentro dos próprios ícones e telas. |
| Fontes | Rennes nos títulos (com acentos sintéticos, porque a versão Personal Use não tem diacríticos). Inter no lugar da Helvetica Neue, que não veio em arquivo. |
| Legibilidade | Títulos de 120 px ou mais e textos de apoio de 40 px ou mais, dentro da margem segura do 9:16. Só a interface da conversa com o pastor usa letras menores (22–30 px), como numa tela de celular de verdade, e a fala diz o mesmo conteúdo. |
| 3D | Ícones, relógios, celular e números com extrusão, perspectiva, rotação e sombra. |
| Transições | Cortes secos nas pausas da fala, com punch de zoom, tremor e desfoque de movimento nos impactos. |
| Música | Trilha cerca de 16 LU abaixo da voz, com fade de entrada e saída. |
| Volume final | Mixagem normalizada para −14 LUFS integrados, pico real de −1,3 dBFS medido (alvo −1,5 dBTP no loudnorm). |
| Duração | 59,9 s (dentro do limite de 60 s). |
| Integridade | Conferida com ffprobe: H.264 1080×1920 30 fps (1797 quadros, 59,9 s) e AAC 48 kHz; o arquivo abre e decodifica inteiro. |

## Pendências para a dona do projeto
- Confirmar a licença da Rennes para uso público, porque o arquivo é "Personal Use".
- O pastor Rafael aparece com o avatar da UMADSAL. Se preferir, envie uma foto dele para trocar.
- Se tiver a Helvetica Neue licenciada, troque `TEXTO` em `identidade.ts`.
