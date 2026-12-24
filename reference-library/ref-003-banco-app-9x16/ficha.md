# ref-003-banco-app-9x16

> Ficha de referência. Os campos marcados como **(auto)** foram preenchidos por `npm run analisar-referencia`.
> Todo o resto é observação humana — **só registre o que conseguiu ver nos quadros** (folha-contato.png e sequências).

## Identificação
| Campo | Valor |
| --- | --- |
| Arquivo original **(auto)** | ba17708d-ScreenRecording_12-24-2026_12-37-46_1.mp4 |
| Duração **(auto)** | 8.31 s |
| Resolução / fps **(auto)** | 1284×2778 · 51.1871 fps |
| Recorte usado na análise **(auto)** | 900:1620:180:380 |
| BPM estimado **(auto)** | 126.0 (ver confiança em analise/resumo.json) |
| Origem (de onde veio, quem fez) | Instagram (Reels), enviado pela dona do projeto |
| Natureza do material | gravação de tela |
| Proporção da peça | 9:16 |
| Marca(s) presentes (NÃO reproduzir) | banco digital |
| Direitos | uso apenas como referência interna |

## Resumo em uma frase
A cor vira transição: um ponto cresce, uma faixa sobe, e a tela inteira muda.

## Observações (com tempo)
| Tempo | Categoria | Observação |
| --- | --- | --- |
| ~1,75–2,25 s | transição | o texto entra e um ponto se expande até virar o fundo |
| ~2,0 s | texto | palavras entram uma a uma, da esquerda para a direita, com desfoque |
| ~2,5 s | transição | faixa de cor sai na vertical com borda desfocada |
| ~5,2 s | transição | passagem vertical rápida com desfoque direcional |
| ~5,8–6,8 s | elementos | objeto sobe da base enquanto o fundo se divide em duas cores |

## Mapeamento para a biblioteca
| Padrão observado | Já existe? | Ação |
| --- | --- | --- |
| ponto que vira fundo | sim — `ColorBloom`, `radialReveal` | nenhuma |
| palavras rápidas com desfoque | parcial | preset `chicote` |
| cor subindo na vertical | não | implementado: `liquidRise` |

## Limitações desta análise
- Tela filmada em ângulo e recomprimida: tempos aproximados (quadros a cada 0,25 s) e fontes não identificáveis com certeza. Tempos relativos à gravação enviada.
