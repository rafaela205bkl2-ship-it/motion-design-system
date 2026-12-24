# ref-003-marca-varejo-vermelha

> Ficha de referência. Os campos marcados como **(auto)** foram preenchidos por `npm run analisar-referencia`.
> Todo o resto é observação humana — **só registre o que conseguiu ver nos quadros** (folha-contato.png e sequências).

## Identificação
| Campo | Valor |
| --- | --- |
| Arquivo original **(auto)** | refA.mp4 (gravação de tela 12-38-07.mp4; não versionado) |
| Duração **(auto)** | 8.10 s |
| Resolução / fps **(auto)** | 1284×2778 · 59.3827 fps |
| Recorte usado na análise **(auto)** | — |
| BPM estimado **(auto)** | 123.0 (ver confiança em analise/resumo.json) |
| Origem | enviada pela dona do projeto (pasta no Drive) |
| Natureza do material | **gravação de tela** de um programa de edição sendo filmado; a interface do programa aparece |
| Proporção da peça | não verificada (o enquadramento é da gravação) |
| Marca(s) presentes (NÃO reproduzir) | marca de varejo em vermelho e branco e sua frase |
| Direitos | uso apenas como referência interna |

## Resumo em uma frase
Frase curta em bloco apertado e formas que recolhem num ponto.

## Observações (com tempo)
| Tempo | Categoria | Observação |
| --- | --- | --- |
| ~1,8 s | texto | linha pequena sobre palavra grande, entrelinha muito fechada |
| ~2,2 s | transições | a composição recolhe em círculo |
| após ~2,2 s | elementos | anel com contador |
| ~7 s | composição | chamada para ação em cápsula |

## Padrões
- **Recorrentes com outras referências:** expansão ou recolhimento radial (001, 002, 004); encerramento com CTA.
- **Particulares:** anel com contador; entrelinha fechada em dois tamanhos.

## Mapeamento para a biblioteca
| Padrão observado | Já existe? | Ação |
| --- | --- | --- |
| linha pequena sobre grande | sim: `PosterType` | criado nesta produção |
| recolhimento em círculo | sim: `radialReveal` | nenhuma |
| anel com contador | não | candidato |

## Limitações desta análise
- A análise automática rodou sem recorte: as métricas incluem a interface da gravação e o BPM tem baixa utilidade.
- Tempos com "~" são aproximados.
- Fonte não identificada.
