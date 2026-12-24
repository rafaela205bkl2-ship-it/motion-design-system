# JJ Distribuidora: pacote de motion para Story

9:16 · 1080×1920 · 30 fps · 476 quadros (15,87 s) · cortado na música (150 BPM, 1 batida = 12 quadros)

## Slogan

- **Principal:** Tem depósito. E tem a JJ.
- **Apoio 1:** Não é só bebida. É padrão JJ.
- **Apoio 2:** Rolê bom começa aqui.
- **CTA:** Pede no zap.

O contraste não ataca ninguém: o primeiro tempo é genérico na forma (palavra repetida, papel sem graça) e o segundo é a marca.

## 1. Decupagem

| # | Tempo | Na música | Texto | Imagem, câmera e luz | Líquido e gelado | Saída |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0,00–1,80 s | "Se me ver no galeroso" | TEM DEPÓSITO. | Papel creme com nove linhas de DEPÓSITO, todas iguais. O âmbar que cobre a tela recolhe e vira o ponto final. Câmera fixa, luz chapada de propósito | – | O ponto pulsa na batida e explode em círculo |
| 2 | 1,80–3,47 s | "na moral, me deixa lá" | E TEM A **JJ** | Dentro da cerveja, contraluz âmbar. Câmera avança 7%. Os dois J batem com 3 quadros de diferença | Cerveja procedural: bolhas, colarinho e turbulência que acalma | Mergulho com borrão radial |
| 3 | 3,47–5,07 s | "Joga a mão em cima" | NÃO É SÓ BEBIDA. | Dois copos vêm das laterais e se chocam **na batida (3,87 s)**. Tremor curto e avanço de 4,5% | Respingo em dois planos, atrás e na frente dos copos | Mergulho pelo ponto do choque |
| 4 | 5,07–7,87 s | "Sente a paz desse lugar" | É PADRÃO **JJ** | Recuo longo, de 2,5× a 1,04×, da borda do copo até a tábua. É o respiro do filme. Luz quente lateral | Lente vista por vidro suado: as gotas refratam a cena e o vidro vai limpando | Mergulho |
| 5 | 7,87–9,47 s | "Parará, pá, pá" | ROLÊ / BOM / COMEÇA AQUI. | Uma troca por batida (7,87, 8,27 e 8,67 s): chope, garrafa, tela creme. As duas últimas são chicotes verticais | Garrafa suada; no fim a cerveja sobe e cobre a tela | Círculo a partir do centro |
| 6 | 9,47–15,87 s | "Parará… sente a paz" | Tem depósito. E tem a JJ. / PEDE NO ZAP. | As garrafas da logo orbitam e montam o emblema; brinde delas **na batida (10,27 s)**. Cápsula abre com o número rolando. Endereço em duas linhas. Tudo montado e parado por cerca de 3 s | Bolhas no fundo e cerveja na base | Ao repetir, o vídeo recomeça no mesmo âmbar do fundo final |

## 2. Tipografia e transições

### Fontes

| Referência | O que ela usa | Aqui |
| --- | --- | --- |
| ref-005 (cerveja) | Letreiro gótico octogonal com extrusão. **Fonte não identificada**; parece desenho exclusivo | **Big Shoulders 900** (SIL OFL): mesma construção condensada de cantos cortados |
| ref-004 (cartão roxo) | Sem serifa geométrica proprietária. **Não identificada com certeza** | **Gabarito 500/800** (SIL OFL) |
| ref-003 (marca vermelha) | Geométrica pesada proprietária. **Não identificada** | Gabarito 800 no texto; Big Shoulders no título |
| Logo JJ | Letreiro próprio | Redesenhado em vetor, sem trocar a fonte |

- Título: caixa-alta, entrelinha 0,86–0,90, espaçamento −0,01 em, linhas de tamanhos diferentes em bloco.
- Extrusão dura de 12–20 px para baixo e à direita, em `#6E2703`. Sem glow.
- Cores: âmbar `#F29F05` (medido na logo), creme `#F4E6C6`, espuma `#FFF4DC`, tinta `#140C06`, queimado `#B43F07`.

### A letra como transição

| Recurso | Vem de | Uso | Duração e curva |
| --- | --- | --- | --- |
| Ponto que cresce e cobre a tela | ref-004, 2,2–2,4 s; ref-003, ~2,2 s | 1→2 e 5→6 | 8 quadros, `wipe` |
| Mergulho com borrão radial | ref-005, 4,07–4,60 s e 5,87–6,20 s | 2→3, 3→4, 4→5 | 10 quadros; sai com `exit`, entra com `enterStrong`, troca no pico |
| Chicote vertical com borrão | ref-004, ~2,6–2,8 s | dentro da cena 5 | 6 quadros, `camera`; o pico cai na batida |
| Letreiro letra a letra | ref-005, 14,8–15,5 s | títulos das cenas 1, 2, 4, 5 e 6 | 0,30–0,40 s por letra, em cascata |
| Peças orbitam e formam a marca | ref-004, 0–1 s | emblema da cena 6 | ~0,8 s, pousa na batida |
| Dígitos rolando | ref-004, 3,4–4,4 s | número do WhatsApp | 0,62 s, 0,024 s entre dígitos |

As curvas estão em `src/motion/easing.ts`.

## 3. Implementação

Componentes novos, na biblioteca: `SparklingLiquid`, `Condensation`, `Splash`, `zoomBlur`, `PosterType`, `RollingNumber`.
Cenas em `src/producoes/jj-distribuidora-story/cenas/`; dados, cores e batidas em `marca.ts`.

**Camadas, de trás para a frente:** fundo → líquido → foto ou vídeo → respingo → título → marca → CTA. Cada uma é um elemento separado.

**Áreas seguras:** nada essencial acima de 250 px nem abaixo de ~1500 px. O rodapé fica livre para a barra de resposta
do Instagram e do WhatsApp. Margem lateral mínima de ~65 px nos textos.

**Render:**

```bash
npx remotion render jj-distribuidora-story-9x16 out/jj-story-9x16.mp4 --gl=angle --crf=16 --timeout=120000
```

`--gl` é obrigatório porque o líquido e as gotas usam WebGL. Em máquina sem placa de vídeo, use `--gl=swangle`.

**Mudar um dado:** número e endereço estão em `DADOS`, no arquivo `marca.ts`.
**Trocar a música:** o corte está preso a 150 BPM. Outra faixa exige refazer `INICIO`, `batida` e as durações do roteiro.

O Remotion entrega cor em faixa completa. Converta para o padrão que celulares e redes esperam:

```bash
ffmpeg -i out/jj-story-9x16.mp4 -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -crf 15 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart out/JJ-Distribuidora-Story.mp4
```

## 4. Assets

### O que foi tratado

| Original | Tratamento | Resultado |
| --- | --- | --- |
| Logo (IMG_6282, 5143 px) | Serrilhado eliminado: redesenho em 31 peças vetoriais | `imagens/logo-jj.svg` |
| Peça do brinde (IMG_6285 ou 6286, 1080×1350) | Textos, selos e caixa de CTA removidos; dois copos recortados; ampliação 2× | `imagens/brinde-esq.webp`, `brinde-dir.webp` |
| Peça da tábua de petiscos (1080×1350) | Textos e logo removidos; ampliação 2× | `imagens/tabua.jpg` |

**Atenção:** onde havia texto por cima da foto, a imagem foi **reconstruída por IA**. São trechos dos copos do brinde e do topo da tábua.

### O que refazer, por prioridade

1. **Foto do brinde sem arte por cima**, no arquivo original da câmera. É a que mais ganha.
2. **Produtos reais da JJ**: garrafas e latas geladas, contra fundo liso, luz de contra, 4K. Hoje o chope e a garrafa da cena 5 são de banco gratuito.
3. **Fachada, geladeira cheia e entrega**: é o que prova o "padrão JJ". Vertical, 60 fps.
4. **Foto da tábua sem arte por cima.**
5. **Música em arquivo de qualidade**: a recebida é uma gravação de tela.
6. **Opcional, em 3D:** garrafa da logo modelada, com gotas, para o lugar da cena 5.

### O que foi baixado, e de onde

| Item | Origem | Licença | No vídeo? |
| --- | --- | --- | --- |
| 3 imagens, 3 vídeos de referência, 1 música | Google Drive da dona do projeto | da cliente / de terceiros | imagens e música sim; vídeos só para análise |
| `coverr-glass-of-beer-9656`, `coverr-bottle-of-beer-2673` | `cdn.coverr.co/videos/<nome>/1080p.mp4` | Coverr: uso comercial gratuito, sem crédito | sim, cena 5 |
| `coverr-pouring-beer-in-slow-motion-1435` e prévias pequenas de cerca de 60 outros clipes | coverr.co | idem | não; só para escolher |
| Big Shoulders, Gabarito | Google Fonts, por `@remotion/google-fonts` | SIL OFL | sim |
| Ícone do WhatsApp | Simple Icons | CC0 (a marca é da Meta) | sim |
| LaMa (`Carve/LaMa-ONNX`), Real-ESRGAN x2plus (`tidus2102`) e duas variantes não usadas | Hugging Face | ver a página de cada modelo | só no tratamento |
| ISNet (rembg), Whisper small (faster-whisper) | baixados pelas próprias bibliotecas | ver a página de cada modelo | só no recorte e na letra |
| librosa, OpenCV, potracer, vtracer, onnxruntime e afins | PyPI | código aberto | só como ferramenta |

Pexels, Pixabay, Unsplash e Mixkit recusaram acesso automático; nada foi baixado de lá.
Os efeitos sonoros foram sintetizados (`ferramentas/sfx.py`), sem amostras de terceiros.

## 5. Antes de publicar

- [ ] **Música:** confirmar a licença para uso comercial. Sem ela, exportar sem trilha e aplicar a faixa pela biblioteca do Instagram, se a conta tiver acesso.
- [ ] **Aviso "Beba com moderação…":** foi acrescentado, não estava no pedido. Confirmar.
- [ ] Conferir o número tocando no link ou figurinha de WhatsApp: o vídeo em si não é clicável.
