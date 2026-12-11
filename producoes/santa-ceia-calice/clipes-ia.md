# Clipes de IA — Santa Ceia Cálice

Hoje os três planos de Jesus usam a **imagem de referência animada em 2.5D** como provisória:
a imagem foi separada em camadas (`imagens/jesus-fundo.jpg`, `jesus-figura.png`, `jesus-cabeca.png`,
`jesus-mao.png`, geradas por `separar-camadas.py`) e ganha paralaxe, respiração, aceno leve de cabeça,
cálice que sobe um pouco, velas tremulando e poeira na luz. Ele não fala nem gesticula: isso só com o clipe de IA.

## Como trocar pelo clipe gerado

1. Exporte o quadro real logo antes de cada corte (tempos do material `videos/tomadas.mp4`):
   - Jesus A: 1,10 s · Jesus B: 5,07 s · Jesus C: 9,07 s
2. Gere o primeiro quadro (image-to-image, com a imagem de referência como referência de personagem/estilo)
   e anime (image-to-video, 3–5 s). Prompts abaixo.
3. Salve como `public/producoes/santa-ceia-calice/videos/jesus-a.mp4` (e `-b`, `-c`).
4. Em `src/producoes/santa-ceia-calice/cenas/Tomada.tsx`, em `PLANOS`, preencha `clipe: "videos/jesus-a.mp4"`
   e volte o `quadro` para `{ scale: 1, fx: 0.5, fy: 0.5, push: 0.03 }` (o clipe já vem enquadrado).
5. Renderize: `npx remotion render santa-ceia-calice-16x9 out/santa-ceia-calice-16x9.mp4`

## Bloco de estilo (final de todos os prompts)

Style: cinematic biblical-era Last Supper atmosphere, rustic upper room of rough limestone walls and Roman arches, warm intimate lighting from oil lamps and candles with soft side light from a small window, gentle haze, shallow depth of field with blurred disciples in rough linen seated at low wooden tables with clay bowls and bread in the background, warm amber and earthy brown palette, natural skin texture, photorealistic, 35mm film look, 16:9. Same face and appearance as the character reference: long wavy dark-brown hair, full beard, serene solemn expression. No text, no watermark, no logos, no subtitles.

**Negativo:** modern clothing, suit, tie, glasses, plastic cup, modern chairs, white painted wall, red chairs, text, watermark, logo, captions, extra fingers, deformed hands, two cups, halo, glowing aura, cartoon, oversaturated

## Jesus A (cena 1)
- Quadro: Medium shot, Jesus seated on the right third of the frame in three-quarter profile facing screen-left, exactly matching the pose, scale and head position of the source frame. His right hand holds a small rustic clay cup at chin height on the left side of the frame, fingers wrapped around it the same way. He wears an undyed rough linen tunic with an earthy brown wool mantle over the shoulder. Eyes resting on the cup, lips slightly parted as if speaking softly. [STYLE]
- Movimento: Jesus speaks a few quiet words while gently looking at the clay cup in his hand, subtle natural head movement, candle flames flicker softly behind him, slight haze drifting, locked-off camera with a very slow push-in. Calm, reverent pacing. [STYLE]

## Jesus B (cena 3 — momento principal)
- Quadro: Medium shot, Jesus seated on the right side of the frame facing screen-left, his right arm extended forward raising a small rustic clay cup at eye level on the left of the frame, matching the arm angle and hand position of the source frame exactly. Undyed linen tunic sleeve visible along the extended arm, earthy brown mantle draped over his left shoulder. A candle flame sits softly out of focus directly behind the cup, warm rim light on his face and hand. Solemn, focused expression, mouth open mid-sentence. [STYLE]
- Movimento: Jesus holds the cup steadily outstretched and speaks with quiet conviction, the cup rises a few centimeters as if offering it, warm candlelight flickers across the clay surface, disciples in the soft-focus background turn slightly toward him. Static camera, subtle handheld breathing. [STYLE]

## Jesus C (cena 5 — final)
- Quadro: Medium close-up, Jesus seated on the right third facing screen-left, right hand raised at shoulder height holding a small rustic clay cup on the left of the frame, matching the source frame's pose and framing. Undyed linen tunic, earthy brown mantle. Warm side light from a window and oil lamps, soft golden haze, a gentle serene expression. [STYLE]
- Movimento: Jesus finishes speaking, lowers his gaze to the clay cup and gives a faint, peaceful smile, his breathing calm, candle flames flicker, dust drifting in the window light. Very slow cinematic push-in toward his face and the cup. Ending moment, still and reverent. [STYLE]
