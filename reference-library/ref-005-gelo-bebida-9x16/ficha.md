# ref-005-gelo-bebida-9x16

> Ficha de referência. Os campos marcados como **(auto)** foram preenchidos por `npm run analisar-referencia`.
> Todo o resto é observação humana — **só registre o que conseguiu ver nos quadros** (folha-contato.png e sequências).

## Identificação
| Campo | Valor |
| --- | --- |
| Arquivo original **(auto)** | ScreenRecording_12-24-2026 12-35-19_1.mp4 |
| Duração **(auto)** | 19.58 s |
| Resolução / fps **(auto)** | 1640×2360 · 48.9785 fps |
| Recorte usado na análise **(auto)** | 1230:1500:565:80 |
| BPM estimado **(auto)** | — (ver confiança em analise/resumo.json) |
| Origem (de onde veio, quem fez) | prévia de template pago em site de design, enviada pela dona do projeto |
| Natureza do material | gravação de tela |
| Proporção da peça | 9:16 |
| Marca(s) presentes (NÃO reproduzir) | template pago; cervejas fictícias (não copiar layout nem arquivos) |
| Direitos | uso apenas como referência interna |

## Resumo em uma frase
Gelo como matéria de transição e a bebida como herói.

## Observações (com tempo)
| Tempo | Categoria | Observação |
| --- | --- | --- |
| ~13,9–14,1 s | transição | geada aparece sobre a cena e a cobre por inteiro |
| ~14,1–14,4 s | transição | a geada clareia, funde em azul e revela a próxima cena |
| ~14,4–14,5 s | elementos | a garrafa entra com desfoque de movimento; a tampinha cresce até virar selo |
| ~15,0–16,0 s | ritmo | informações entram em cascata, rodapé por último |

## Mapeamento para a biblioteca
| Padrão observado | Já existe? | Ação |
| --- | --- | --- |
| geada que cobre e revela | não | implementado: `frostReveal`, preset `gelo` |
| objeto herói que pousa | sim — `ObjectEnter` fall | nenhuma |

## Limitações desta análise
- O vídeo mostra o player e a página do site; a peça só toca por inteiro de ~12 s a ~18 s, com avanço manual, então o ritmo original pode ser diferente.
