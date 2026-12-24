# JJ Distribuidora — Story 9:16 (1080×1920, 30 fps, 14,4 s)

## Slogan
- **Principal:** Depósito tem em todo canto. JJ, só aqui.
- **Apoio 1 (usado na cena 3):** Gelada é o mínimo.
- **Apoio 2 (reserva):** Uns vendem bebida. A JJ entrega o padrão.

## Decupagem (tempo global)
| Tempo | Cena | Imagem e câmera | Texto | Saída |
| --- | --- | --- | --- | --- |
| 0,0–2,8 s | Todo canto | garrafas de barro fosco, idênticas, andam um passo por batida; luz chapada, sem cor | Depósito tem / em todo canto. | geada cobre a tela (pico em 2,8 s) |
| 2,8–6,3 s | Só aqui | o gelo derrete do centro; a garrafa pousa em 3,2 s com o grave; contraluz dourado, condensação, gelo em 3 profundidades; câmera avança 5% | JJ, / só aqui. | círculo cresce da garrafa |
| 6,3–9,2 s | Gelada | macro da condensação; a câmera desce até o preto do rótulo | Gelada / é o mínimo. | cerveja com espuma enche a tela |
| 9,2–14,4 s | Pede no WhatsApp | tampinha com o emblema pousa em 10,0 s; o botão nasce de um círculo; ~3 s de leitura parada, com 2 pulsos | Pede no WhatsApp. / (75) 98180-0028 / endereço / aviso 18+ | volta ao âmbar do quadro 0 (loop) |

## Tipografia
As fontes exatas **não puderam ser confirmadas**: as referências são gravações de tela comprimidas. Escolha por comparação visual lado a lado:

| Na referência | Usada aqui (licença SIL OFL) |
| --- | --- |
| condensada alta e pesada (ref-005: produto e preço) | **Sofia Sans Extra Condensed 900** — títulos e telefone |
| geométrica pesada (ref-003 e ref-004: frases) | **Gabarito 500/700** — apoio, endereço e aviso |

| Comportamento | Origem | Implementação | Curva |
| --- | --- | --- | --- |
| palavras chegam rápidas da lateral com desfoque | ref-003 | `textPresets.chicote` | `enterStrong` (0.16, 1, 0.3, 1) |
| letras nascem do centro com escala | sistema | `textPresets.impacto` | `enterStrong` |
| linha pequena + palavra enorme | ref-004 | cenas 1 e 3 | — |
| gelo que cobre e derrete | ref-005 | `frostReveal` / `gelo` | `enter` e `camera` |
| cor que sobe na vertical | ref-003 | `liquidRise` / `espuma` | `wipeSmooth` |
| círculo que vira botão | ref-004 | `PillReveal` | mola com 3% de sobra |

## Trilha
Original, sintetizada em `gerar-trilha.py`, a 150 BPM (pulso de 75/150 medido na música enviada). Nenhuma melodia, letra, voz ou amostra da música foi usada: gravação comercial em anúncio exige licença. A versão sem trilha existe para quem for aplicar a música pelo próprio Instagram.

## O que foi baixado
| Item | Origem | Onde ficou |
| --- | --- | --- |
| dependências do projeto | npm (`npm ci`) | `node_modules/` |
| Sofia Sans Extra Condensed, Gabarito | Google Fonts, via `@remotion/google-fonts` | carregadas no render |
| glifo do WhatsApp | simple-icons (CC0) | embutido em `cenas/PedeNoZap.tsx` |
| Blender 5.3.1 (`bpy`) | PyPI | só no ambiente de produção, fora do repositório |

O template pago visto em ref-005 **não** foi baixado nem copiado. Garrafa, tampinha, gelo, espuma e geada foram gerados aqui (`3d/cena.py`, `scripts/gerar-geada.py`).

## Checklist de assets
- [x] Emblema vetorizado sem serrilhado: `imagens/jj-preto.svg` (sobre âmbar) e `imagens/jj-duo.svg` (sobre preto)
- [x] Garrafa, macro, tampinha, gelo e espuma em 3D, com fundo transparente
- [ ] Confirmar que a JJ entrega a bebida gelada (o texto "Gelada é o mínimo" promete isso)
- [ ] Aprovar o emblema no rótulo da garrafa: ela é ilustrativa, não um produto à venda
- [ ] Opcional: foto real de um produto vendido, com autorização de uso da marca, para trocar a garrafa
- [ ] Opcional: vídeo vertical da fachada ou da entrega, para uma segunda versão

## Render
```bash
npx remotion render jj-distribuidora-story-9x16 out/jj-story.mp4 --crf=16
```
