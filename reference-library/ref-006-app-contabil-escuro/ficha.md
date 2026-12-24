# ref-006-app-contabil-escuro

> Ficha de referência. Os campos marcados como **(auto)** foram preenchidos por `npm run analisar-referencia`.
> Todo o resto é observação humana — **só registre o que conseguiu ver nos quadros** (folha-contato.png e sequências).

## Identificação
| Campo | Valor |
| --- | --- |
| Arquivo original **(auto)** | fad4c911-ScreenRecording_12-24-2026_14-45-36_1.mp4 (não versionado) |
| Duração **(auto)** | 10.52 s |
| Resolução / fps **(auto)** | 1640×2360 · 60 fps |
| Recorte usado na análise **(auto)** | 1276:690:142:516 |
| BPM estimado **(auto)** | — (ver confiança em analise/resumo.json) |
| Origem | enviada pela dona do projeto na conversa |
| Natureza do material | gravação de tela de um site, com a página em volta; analisado com recorte |
| Proporção da peça | peça em 16:9 |
| Marca(s) presentes (NÃO reproduzir) | aplicativo de contabilidade e sua interface |
| Direitos | uso apenas como referência interna |

## Resumo em uma frase
Câmera inclinada num mundo escuro, em que um dado viaja de tela em tela.

## Observações (com tempo)
| Tempo | Categoria | Observação |
| --- | --- | --- |
| 0,3–0,8 s | transições | o símbolo racha em duas peças, que saem do centro; do fundo dele nasce o painel |
| 1,0–2,2 s | câmera | painel em perspectiva; linha de gráfico se desenha enquanto a câmera recua |
| 3,2–3,8 s | transições | câmera desce e um recibo de papel entra pela direita |
| 5,0–5,6 s | elementos | recibo encolhe e entra na linha da lista |
| 6,3–7,0 s | elementos | um valor sai da lista e viaja até a tela seguinte |
| 8,8–9,2 s | transições | barra de progresso se curva e vira anel com contador |

## Padrões
- **Recorrentes com outras referências:** elemento vira transição (001, 002, 004); contador (001, 004).
- **Particulares:** câmera em perspectiva; objeto de papel que entra na interface; barra que vira anel.

## Mapeamento para a biblioteca
| Padrão observado | Já existe? | Ação |
| --- | --- | --- |
| elemento que atravessa as cenas | particular da produção: `Tampinha.tsx` | avaliar componente genérico |
| barra que vira anel | não | candidato |

## Limitações desta análise
- Tempos lidos em quadros a 6 fps: margem de ±0,17 s.
- O trecho é parcial: a gravação termina antes do fim da peça.
