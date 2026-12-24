# JJ Distribuidora: pacote de motion para Story

9:16 · 1080×1920 · 30 fps · 476 quadros (15,87 s) · cortado na música (150 BPM, 1 batida = 12 quadros)

> **Versão 2.** Refeita a partir das referências ref-005, ref-006 e ref-007 e dos dois prints de tipografia.
> A versão 1 está no histórico do git (commit "Adiciona produção JJ Distribuidora Story").

## Conceito: a tampinha

Uma única forma conduz o filme, como na ref-007. A tampinha da JJ salta da garrafa, enche a tela, vira o sol do sertão,
o filme cabe num mosaico, o mosaico cabe num celular, e a pílula da câmera do celular vira o botão do WhatsApp.

**Baianidade, sem cartão-postal:** fachadas de platibanda (o casario do interior), mandacaru, bandeirolas, fitas coloridas,
traço de xilogravura de cordel e a fala: "Oxe", "na moral" (que já está na música) e "é barril dobrado".

## Slogan e falas

- **Principal:** Tem depósito. E tem a JJ.
- **Apoio 1:** Oxe, não é só bebida. É padrão JJ, na moral.
- **Apoio 2:** Rolê na JJ é barril dobrado!
- **CTA:** Pede no zap

## 1. Decupagem

| # | Tempo | Na música | Texto | Imagem e câmera | Como passa para a próxima |
| --- | --- | --- | --- | --- | --- |
| 1 | 0,00–1,80 s | "Se me ver no galeroso" | TEM DEPÓSITO | Papel cru, letra gigante. A garrafa 3D sobe **na frente da letra**, treme e estoura em 1,47 s | A cor explode da boca da garrafa |
| 2 | 1,80–3,40 s | "na moral, me deixa lá" | *E tem a* **JJ** | A tampinha gira até encher a tela; o JJ dela completa a frase. Fitas disparam de trás | A tampinha vira o sol |
| 3 | 3,40–5,07 s | "Joga a mão em cima" | *Oxe,* NÃO É SÓ BEBIDA | Casario, mandacaru e sol sobem. Os copos se chocam **na batida (3,87 s)**, na frente da letra | Mergulho no copo |
| 4 | 5,07–7,37 s | "Sente a paz desse lugar" | É PADRÃO JJ, *na moral.* | De dentro do copo, por vidro suado que limpa, a câmera recua até o fim de tarde. Letra **atrás** dos copos | A cena encolhe e vira uma peça do mosaico |
| 5a | 7,37–8,10 s | "Parará" | *Rolê* NA JJ | Mosaico de fachadas, com a cena 4 ainda viva no centro | Mergulho na peça do barril |
| 5b | 8,10–9,33 s | "Parará, pá, pá" | É BARRIL *dobrado!* | A letra bate em 8,27 s; o segundo barril cai em 8,67 s e **dobra** | O mundo encolhe para dentro de um celular |
| 6 | 9,33–15,87 s | "Parará… sente a paz" | PEDE NO ZAP | Garrafas da logo orbitam o celular; ele cai, a pílula fica e vira o botão. Logo, slogan, número, endereço. ~3 s parado | – |

Entre as cenas 4, 5 e 6 não há corte: cada cena carrega a anterior, em movimento, dentro dela.

## 2. Tipografia e transições

| Print enviado | Fonte original | Aqui |
| --- | --- | --- |
| Letra condensada gigante atrás do produto | Exclusiva da marca do print, não licenciável | **Anton** (SIL OFL), esticada de 1,16 a 1,62 na vertical |
| Manuscrita de pincel | "Brahma Script", nome que aparece no próprio print; exclusiva | **Yellowtail** (SIL OFL), com o traço engrossado em 3% e sombra dura |
| – (textos pequenos) | – | **Oswald 500/600** (SIL OFL) |

**Regra:** a condensada é a afirmação e fica no cenário, parcialmente coberta pelo produto. A manuscrita é a fala e cruza por cima, inclinada de 6 a 9 graus.

| Transição | Vem de | Duração e curva |
| --- | --- | --- |
| Peças saem do centro e a forma seguinte nasce delas | ref-006, 0,3–0,8 s; ref-007, 1,0–2,0 s | tampinha: 24 quadros, `camera` |
| Círculo abre outro mundo | ref-007, 9,2–9,8 s | 8 quadros, `wipe` |
| Mergulho com borrão radial | ref-005, 4,07–4,60 s | 10 quadros |
| Quadro vira peça de mosaico, câmera entra em outra peça | ref-007, 2,2–4,8 s | 11 e 10 quadros, `camera` |
| Tela encolhe e vira celular; a pílula salta para fora | ref-007, 10,5–12,0 s | 14 e 12 quadros |
| Título escrito da esquerda para a direita | print da manuscrita | 8–15 quadros, `wipeSmooth` |

## 3. Implementação

Componentes novos, na biblioteca: `SparklingLiquid`, `Condensation` (com recorte, para pôr letra atrás do objeto), `Splash`, `Ribbons`, `Bunting`, `zoomBlur`, `PosterType`, `ScriptType`, `RollingNumber`.
Cenas em `src/producoes/jj-distribuidora-story/cenas/`; dados, cores e batidas em `marca.ts`.

**Camadas, de trás para a frente:** céu → sol e raios → casario → letra condensada → produto → respingo → manuscrita → tampinha. Cada uma é um elemento separado.

**Áreas seguras:** nada essencial acima de 250 px nem abaixo de ~1500 px. O rodapé fica livre para a barra de resposta
do Instagram e do WhatsApp. Margem lateral mínima de ~65 px nos textos.

**Render:**

```bash
npx remotion render jj-distribuidora-story-9x16 out/bruto.mp4 --gl=angle --crf=16 --timeout=120000
```

`--gl` é obrigatório porque o líquido e as gotas usam WebGL. Em máquina sem placa de vídeo, use `--gl=swangle`.

**Mudar um dado:** número e endereço estão em `DADOS`, no arquivo `marca.ts`.
**Trocar a música:** o corte está preso a 150 BPM. Outra faixa exige refazer `INICIO`, `batida` e as durações do roteiro.

O Remotion entrega cor em faixa completa. Converta para o padrão que celulares e redes esperam:

```bash
ffmpeg -i out/bruto.mp4 -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -crf 15 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart out/JJ-Distribuidora-Story-v2.mp4
```

## 4. Assets

### O que foi tratado

| Original | Tratamento | Resultado |
| --- | --- | --- |
| Logo (IMG_6282, 5143 px) | Serrilhado eliminado: redesenho em 31 peças vetoriais | `imagens/logo-jj.svg` |
| Peça do brinde (IMG_6285 ou 6286, 1080×1350) | Textos, selos e caixa de CTA removidos; dois copos recortados; ampliação 2× | `imagens/brinde-esq.webp`, `brinde-dir.webp` |
| Peça da tábua de petiscos (1080×1350) | Textos e logo removidos; ampliação 2× | `imagens/tabua-feira.jpg` e `tabua-copos.webp`, com o fundo trocado pelo casario |

**Atenção:** onde havia texto por cima da foto, a imagem foi **reconstruída por IA**. São trechos dos copos do brinde e do topo da tábua.

### O que foi criado do zero

| Item | Como | Script |
| --- | --- | --- |
| Tampinha (26 quadros), garrafa suada, barril | Modelagem 3D no Blender 5.2 (Cycles) | `ferramentas/objetos3d.py` |
| Casario, mandacaru, morros, sol, padrão geométrico | Vetor original, traço de xilogravura | `ferramentas/cordel.py` |

A garrafa, a tampinha e o barril são **peças de cena, não produtos à venda**.

### O que refazer, por prioridade

1. **Foto do brinde sem arte por cima**, no arquivo original da câmera. É a que mais ganha.
2. **Produtos reais da JJ**: garrafas e latas geladas, contra fundo liso, luz de contra, 4K. Hoje a garrafa é um modelo 3D genérico.
3. **Fachada, geladeira cheia e entrega**: é o que prova o "padrão JJ". Vertical, 60 fps.
4. **Foto da tábua sem arte por cima.**
5. **Música em arquivo de qualidade**: a recebida é uma gravação de tela.

### O que foi baixado, e de onde

| Item | Origem | Licença | No vídeo? |
| --- | --- | --- | --- |
| 3 imagens, 3 vídeos de referência, 1 música | Google Drive da dona do projeto | da cliente / de terceiros | imagens e música sim; vídeos só para análise |
| `coverr-glass-of-beer-9656` | `cdn.coverr.co/videos/<nome>/1080p.mp4` | Coverr: uso comercial gratuito, sem crédito | sim, uma peça do mosaico |
| `coverr-bottle-of-beer-2673`, `coverr-pouring-beer-in-slow-motion-1435` e prévias pequenas de cerca de 60 outros clipes | coverr.co | idem | não; só para escolher |
| Anton, Yellowtail, Oswald | Google Fonts, por `@remotion/google-fonts` | SIL OFL | sim |
| Blender 5.2.6 (`bpy`) | PyPI | GPL; as imagens geradas são livres | só como ferramenta |
| Ícone do WhatsApp | Simple Icons | CC0 (a marca é da Meta) | sim |
| LaMa (`Carve/LaMa-ONNX`), Real-ESRGAN x2plus (`tidus2102`) e duas variantes não usadas | Hugging Face | ver a página de cada modelo | só no tratamento |
| ISNet (rembg), Whisper small (faster-whisper) | baixados pelas próprias bibliotecas | ver a página de cada modelo | só no recorte e na letra |
| librosa, OpenCV, potracer, vtracer, onnxruntime e afins | PyPI | código aberto | só como ferramenta |

Pexels, Pixabay, Unsplash e Mixkit recusaram acesso automático; nada foi baixado de lá.
Os efeitos sonoros foram sintetizados (`ferramentas/sfx.py`), sem amostras de terceiros.

## 5. Antes de publicar

- [ ] **Música:** confirmar a licença para uso comercial. Sem ela, exportar sem trilha e aplicar a faixa pela biblioteca do Instagram, se a conta tiver acesso.
- [ ] **Aviso "Beba com moderação…":** foi acrescentado, não estava no pedido. Confirmar.
- [ ] **"Barril dobrado":** gíria baiana de rua. Confirmar se combina com a voz da JJ.
- [ ] Conferir o número tocando no link ou figurinha de WhatsApp: o vídeo em si não é clicável.
