# ref-005-cerveja-cinematica

> Ficha de referência. Os campos marcados como **(auto)** foram preenchidos por `npm run analisar-referencia`.
> Todo o resto é observação humana — **só registre o que conseguiu ver nos quadros** (folha-contato.png e sequências).

## Identificação
| Campo | Valor |
| --- | --- |
| Arquivo original **(auto)** | refC.mp4 (gravação de tela 13-25-32.mp4; não versionado) |
| Duração **(auto)** | 16.05 s |
| Resolução / fps **(auto)** | 1640×2360 · 59.446 fps |
| Recorte usado na análise **(auto)** | — |
| BPM estimado **(auto)** | 202.7 (ver confiança em analise/resumo.json) |
| Origem | enviada pela dona do projeto (pasta no Drive) |
| Natureza do material | gravação de tela |
| Proporção da peça | não verificada (o enquadramento é da gravação) |
| Marca(s) presentes (NÃO reproduzir) | cerveja, rótulo e campanha |
| Direitos | uso apenas como referência interna |

## Resumo em uma frase
Macro gelado, câmera que mergulha e letreiro com corpo.

## Observações (com tempo)
| Tempo | Categoria | Observação |
| --- | --- | --- |
| 0,8–5,6 s | efeitos | macros de condensação e gotas |
| 4,07–4,60 s | transições | mergulho com borrão radial; pico em 2–3 quadros |
| 5,87–6,20 s | câmera | recuo longo que assenta em ~8 quadros |
| 14,8–15,5 s | texto | letreiro extrudado, letra a letra |
| final | composição | aviso de consumo com moderação |

## Padrões
- **Recorrentes com outras referências:** encerramento com assinatura (001, 002).
- **Particulares:** condensação; borrão radial; letreiro extrudado.

## Mapeamento para a biblioteca
| Padrão observado | Já existe? | Ação |
| --- | --- | --- |
| borrão radial | sim: `zoomBlur` | criado nesta produção |
| condensação | sim: `Condensation` | criado nesta produção |
| letreiro extrudado | sim: `PosterType extrude` | criado nesta produção |

## Limitações desta análise
- A análise automática rodou sem recorte: as métricas incluem a interface da gravação e o BPM tem baixa utilidade.
- Tempos com "~" são aproximados.
- Fonte não identificada.
