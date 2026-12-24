# ref-004-cartao-fintech-roxo

> Ficha de referência. Os campos marcados como **(auto)** foram preenchidos por `npm run analisar-referencia`.
> Todo o resto é observação humana — **só registre o que conseguiu ver nos quadros** (folha-contato.png e sequências).

## Identificação
| Campo | Valor |
| --- | --- |
| Arquivo original **(auto)** | refB.mp4 (gravação de tela 12-37-46.mp4; não versionado) |
| Duração **(auto)** | 8.31 s |
| Resolução / fps **(auto)** | 1284×2778 · 51.1871 fps |
| Recorte usado na análise **(auto)** | — |
| BPM estimado **(auto)** | 126.0 (ver confiança em analise/resumo.json) |
| Origem | enviada pela dona do projeto (pasta no Drive) |
| Natureza do material | **gravação de tela** de um Reels que filma um notebook, com textos sobrepostos |
| Proporção da peça | não verificada (o enquadramento é da gravação) |
| Marca(s) presentes (NÃO reproduzir) | marca financeira em roxo, interface e cartão |
| Direitos | uso apenas como referência interna |

## Resumo em uma frase
Cada elemento vira o próximo: nada entra ou sai sem motivo.

## Observações (com tempo)
| Tempo | Categoria | Observação |
| --- | --- | --- |
| 0–1 s | elementos | ícones orbitam e formam a marca, que sai em traço (~1,3–1,6 s) |
| ~1,9–2,1 s | texto | texto entra palavra a palavra, com desfoque |
| 2,2–2,4 s | transições | um ponto cresce até cobrir a tela |
| 2,6–2,8 s | transições | chicote vertical com borrão direcional |
| 3,4–4,4 s | texto | números rolando |
| 5,1–5,4 s | câmera | avanço através do cartão |

## Padrões
- **Recorrentes com outras referências:** expansão radial (001, 002); revelação com desfoque (001, 002); contador (001); elemento vira transição (001, 002).
- **Particulares:** órbita que forma a marca; chicote vertical.

## Mapeamento para a biblioteca
| Padrão observado | Já existe? | Ação |
| --- | --- | --- |
| dígitos rolando | sim: `RollingNumber` | criado nesta produção |
| avanço através do objeto | sim: `zoomBlur` | criado nesta produção |
| ponto que cobre a tela | sim: `radialReveal` | nenhuma |
| chicote vertical entre cenas | parcial: `PosterType` (texto) | candidato; hoje está em C5Role |
| órbita que forma a marca | não | depende da marca; está em Logo.tsx |

## Limitações desta análise
- A análise automática rodou sem recorte: as métricas incluem a interface da gravação e o BPM tem baixa utilidade.
- Tempos com "~" são aproximados.
- Fonte não identificada.
