# ref-007-app-fotos-continuo

> Ficha de referência. Os campos marcados como **(auto)** foram preenchidos por `npm run analisar-referencia`.
> Todo o resto é observação humana — **só registre o que conseguiu ver nos quadros** (folha-contato.png e sequências).

## Identificação
| Campo | Valor |
| --- | --- |
| Arquivo original **(auto)** | 4e594ef9-ScreenRecording_12-24-2026_14-46-42_1.mp4 (não versionado) |
| Duração **(auto)** | 13.87 s |
| Resolução / fps **(auto)** | 1640×2360 · 60.0072 fps |
| Recorte usado na análise **(auto)** | 1250:1230:155:262 |
| BPM estimado **(auto)** | — (ver confiança em analise/resumo.json) |
| Origem | enviada pela dona do projeto na conversa |
| Natureza do material | gravação de tela de um site, com a página em volta; analisado com recorte |
| Proporção da peça | peça quase quadrada |
| Marca(s) presentes (NÃO reproduzir) | aplicativo de fotos, imagens e interface |
| Direitos | uso apenas como referência interna |

## Resumo em uma frase
Uma única forma conduz o filme inteiro, sem corte seco.

## Observações (com tempo)
| Tempo | Categoria | Observação |
| --- | --- | --- |
| 0–1,2 s | elementos | pílula preta recebe a palavra e vira círculo |
| 1,2–2,0 s | transições | o círculo abre como diafragma e vira foto |
| 2,2–3,0 s | transições | a foto encolhe e vira a peça central de um mosaico |
| 3,2–4,0 s | composição | mosaico se reorganiza em torno de uma peça maior |
| 4,2–4,7 s | câmera | mergulho na peça, que ocupa a tela |
| 5,0–5,8 s | texto | título de vidro, que refrata o cenário |
| 7,5–8,8 s | efeitos | luz do dia vira fim de tarde conforme um controle desliza |
| 9,0–9,8 s | transições | lente de vidro mostra o mundo seguinte e cresce até cobrir a tela |
| 10,5–11,2 s | transições | a tela encolhe e vira celular |
| 11,3–12,3 s | elementos | a pílula do celular salta para fora e vira janela |

## Padrões
- **Recorrentes com outras referências:** expansão radial (001, 002, 004); elemento vira transição (001, 002, 004, 006).
- **Particulares:** mosaico; tela que vira aparelho; pílula que salta; título de vidro; mudança de luz.

## Mapeamento para a biblioteca
| Padrão observado | Já existe? | Ação |
| --- | --- | --- |
| mosaico e mergulho na peça | particular da produção: `C5Barril.tsx` | avaliar componente genérico |
| tela que vira celular | particular da produção: `C6Zap.tsx` | avaliar componente genérico |
| círculo que abre outro mundo | sim: `radialReveal` | nenhuma |
| título de vidro | não | candidato |

## Limitações desta análise
- Tempos lidos em quadros a 6 fps: margem de ±0,17 s.
- O trecho é parcial: a gravação termina antes do fim da peça.
