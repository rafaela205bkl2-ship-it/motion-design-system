# ref-004-frase-botao-9x16

> Ficha de referência. Os campos marcados como **(auto)** foram preenchidos por `npm run analisar-referencia`.
> Todo o resto é observação humana — **só registre o que conseguiu ver nos quadros** (folha-contato.png e sequências).

## Identificação
| Campo | Valor |
| --- | --- |
| Arquivo original **(auto)** | 7a4bcef0-ScreenRecording_12-24-2026_12-38-07_1.mp4 |
| Duração **(auto)** | 8.10 s |
| Resolução / fps **(auto)** | 1284×2778 · 59.3827 fps |
| Recorte usado na análise **(auto)** | 560:900:240:900 |
| BPM estimado **(auto)** | 123.0 (ver confiança em analise/resumo.json) |
| Origem (de onde veio, quem fez) | Instagram (Reels), enviado pela dona do projeto |
| Natureza do material | gravação de tela |
| Proporção da peça | 9:16 |
| Marca(s) presentes (NÃO reproduzir) | aplicativo não identificado |
| Direitos | uso apenas como referência interna |

## Resumo em uma frase
Uma linha pequena, uma palavra enorme e um botão que nasce de um círculo.

## Observações (com tempo)
| Tempo | Categoria | Observação |
| --- | --- | --- |
| ~1,25–2,0 s | composição | linha pequena sobre palavra muito maior, fundo de cor única |
| ~6,5–7,0 s | elementos | contador dentro de um círculo com anéis |
| ~7,0–7,25 s | elementos | o círculo se alarga e vira botão em pílula com texto |

## Mapeamento para a biblioteca
| Padrão observado | Já existe? | Ação |
| --- | --- | --- |
| hierarquia extrema de tamanhos | sim — dois `TextReveal` | nenhuma |
| círculo que vira botão | não | implementado: `PillReveal` |

## Limitações desta análise
- Tela filmada em ângulo e recomprimida: tempos aproximados (quadros a cada 0,25 s) e fontes não identificáveis com certeza. Tempos relativos à gravação enviada. A mão do autor cobre parte da peça.
