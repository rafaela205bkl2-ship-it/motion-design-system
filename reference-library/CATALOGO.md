# Catálogo da reference-library

Índice de todas as referências. Adicione uma linha por referência nova (ver [README.md](README.md)).

| Id | Proporção | Duração | BPM | Estilo | Natureza | Traços principais | Ficha |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ref-001-app-financeiro-16x9 | 16:9 | 35,6 s | ~105 (baixa confiança) | calmo | gravação de tela | interface, monocromático, trocas com desfoque, contador, logotipo em traço | [ficha](ref-001-app-financeiro-16x9/ficha.md) |
| ref-002-produto-vibrante-9x16 | 9:16 | 26,5 s | ~131 | vibrante | gravação de tela | produto herói, ciclos de cor radiais, padrão tipográfico, texto atrás do objeto | [ficha](ref-002-produto-vibrante-9x16/ficha.md) |
| ref-003-marca-varejo-vermelha | ver ficha | 8,1 s | – | vibrante | gravação de tela | bloco de texto apertado, recolhe em círculo, cápsula de CTA | [ficha](ref-003-marca-varejo-vermelha/ficha.md) |
| ref-004-cartao-fintech-roxo | ver ficha | 8,3 s | – | vibrante | gravação de tela | ícones formam a marca, ponto cobre a tela, chicote, dígitos rolando | [ficha](ref-004-cartao-fintech-roxo/ficha.md) |
| ref-005-cerveja-cinematica | ver ficha | 16,1 s | – | cinematográfico | gravação de tela | condensação, borrão radial, recuo longo, letreiro extrudado | [ficha](ref-005-cerveja-cinematica/ficha.md) |
| ref-006-app-contabil-escuro | 16:9 | 10,5 s | – | calmo | gravação de tela | câmera em perspectiva, dado que viaja entre telas, barra vira anel | [ficha](ref-006-app-contabil-escuro/ficha.md) |
| ref-007-app-fotos-continuo | ~1:1 | 13,9 s | – | calmo | gravação de tela | forma única conduz tudo, mosaico, lente, tela vira celular | [ficha](ref-007-app-fotos-continuo/ficha.md) |

## Padrões recorrentes consolidados

Traços vistos em **2 ou mais** referências. São a base da identidade, implementada no tema `base`.

| Padrão | Referências | Implementado em |
| --- | --- | --- |
| Revelação esquerda→direita com opacidade + desfoque | 001, 002 | `TextReveal` |
| Troca de texto com dissolve + desfoque (~6 q) | 001, 002 | `TextSwap` |
| Saída com desfoque rápido (2–4 q) | 001, 002 | `TextReveal exitAt` |
| Transições curtas (5–7 q) | 001, 002 | tokens `fast`, `base` |
| Expansão radial a partir de um ponto | 001, 002, 004, 007 | `radialReveal` |
| Elemento vira transição | 001, 002, 004, 006, 007 | `radialReveal origin` + zoom (parcial) |
| Entradas de ~0,5 s com sobra ≤ 7% | 001, 002 | `ObjectEnter`, token `enter` |
| Composição centralizada, poucos elementos | 001, 002 | MASTER_STYLE_GUIDE §5 |
| Encerramento: logotipo → assinatura parada (3–5 s) | 001, 002 | token `outro`, MASTER_STYLE_GUIDE §8 |
| Contador com dígitos rolando | 001, 004, 006 | `RollingNumber` |
| Sem sincronia sistemática com a batida | 001, 002 | MASTER_STYLE_GUIDE §9 (acentos apenas) |

Quando uma referência nova repetir um traço que hoje é "particular", mova-o para esta tabela e avalie implementar.
