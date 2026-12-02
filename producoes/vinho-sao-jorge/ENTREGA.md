# Entrega — Vinho São Jorge · "O tempo passa. A tradição permanece."

## Arquivos

| Entregável | Onde |
| --- | --- |
| Filme final 9:16, 1080×1920, 24 fps, 32 s (H.264 + AAC) | `docs/demo/vinho-sao-jorge/vinho-sao-jorge-9x16.mp4` |
| Versão 2160×3840 (**upscale** do master 1080p, não é 4K nativo) | `docs/demo/vinho-sao-jorge/vinho-sao-jorge-9x16-upscale-2160p.mp4` |
| Trilha original (WAV 48 kHz/24 bits) | `producoes/vinho-sao-jorge/audio/trilha.wav` |
| Sound design separado (WAV) | `producoes/vinho-sao-jorge/audio/sound-design.wav` |
| Mix final masterizado (−14 LUFS, pico −1,1 dBTP) | `producoes/vinho-sao-jorge/audio/mix-final.wav` |
| Storyboard, direção criativa, referências, briefing | `producoes/vinho-sao-jorge/*.md` |
| Projeto 3D (Blender 4.5, scripts que reconstroem cada plano) | `producoes/vinho-sao-jorge/3d/` |
| Texturas e máscaras dos rótulos | `producoes/vinho-sao-jorge/3d/texturas/` |
| Partitura/arranjo (código que gera a trilha) | `producoes/vinho-sao-jorge/audio/compor_trilha.py` |
| Pôster (quadro da assinatura) | `docs/demo/vinho-sao-jorge/poster.jpg` |
| Montagem (Remotion) | `src/producoes/vinho-sao-jorge/Filme.tsx` (composição `vinho-sao-jorge-9x16`) |
| Recursos novos da biblioteca | `src/motion/cine/` (`FrameSequence`, `FilmFinish`, `DustField`, `LightShaft`, `Disperse`, `Engrave`) |

## Como foi feito (o que é 3D real e o que é composição)

| Elemento | Técnica |
| --- | --- |
| Garrafa nova e antiga | **3D real** (Blender). Perfil medido na silhueta do mockup (escala 0,2 mm/px; Ø 7,8 cm, ~27,7 cm). Antiga com o "São Jorge" em relevo no ombro |
| Rótulos | arte original do Drive aplicada em UV de volta completa (proporção 2,42:1, confere com a arte planificada); filetes e cabeçalho com **máscara metálica** (ouro); antigo em BOPP metalizado |
| PET | dielétrico liso + absorção volumétrica bordô (ray tracing, Cycles); escolhido como PET, conforme orientação, com acabamento premium |
| Coroa de vinho (plano 8) | **simulação de fluido real** (Mantaflow FLIP, câmera lenta 0,2×) |
| Manto (plano 5) | **simulação de tecido real** (Blender Cloth), renderizado com transparência e usado como wipe |
| Flocos do rótulo antigo (plano 7) | partículas reais (vórtice + turbulência), emitidas na altura do anel de luz |
| Troca antiga → nova (plano 7) | máscara por plano de luz animado (as duas garrafas são reais; o anel separa uma da outra) |
| Vinho nos sulcos (planos 1–2) | mapa de fluxo **geodésico** calculado sobre a silhueta do cavaleiro (não é simulação de fluido) |
| Gota (plano 1) | animação por quadros-chave (não simulada) |
| Condensação | ~3.800 gotas de malha real com refração, distribuídas pelo perfil da garrafa |
| Feixe de luz (plano 1), poeira e brasas extras | **composição** no Remotion (`LightShaft`, `DustField`) |
| Assinatura (planos 12–13) | uma placa 3D estática + push-in de 2% e textos na composição (câmera e cena paradas) |
| Slogan | `Disperse` ("O TEMPO PASSA." vira poeira) e `Engrave` ("A TRADIÇÃO PERMANECE." gravada em ouro, imóvel) |

## Trilha e sound design
- Composição original escrita nota a nota (80 BPM, ré menor modal → **ré maior** no "PERMANECE"); motivo de 4 notas ré–lá–sol–lá.
- Timbres: **Sonatina Symphonic Orchestra** — Mattias Westlund, licença **CC-BY 3.0** (crédito obrigatório em ficha técnica/descrição).
- Tambores, impactos, gongos, "tique" do tempo e todo o sound design: síntese própria (numpy).
- Silêncio absoluto antes da revelação (17,4–18,0 s); impacto em 18,0 s (batida 24).

## Limitações (ditas com clareza)
1. **Resolução:** máquina sem GPU (4 CPUs). Master em 1080×1920; a versão 2160×3840 é **upscale**. Para 4K nativo, renderize os scripts de `3d/planos/` numa máquina com GPU (`./fila_render.sh` com `--escala 2`).
2. **Rótulo:** a arte veio em JPEG de 1600 px (sem vetor). Foi ampliada (Lanczos 3×) para os macros; um arquivo vetorial melhoraria os macros.
3. **Embalagem antiga:** só havia foto em perspectiva; as proporções do PET antigo foram estimadas pelos marcos visíveis.
4. **Trilha:** amostras orquestrais livres soam bem, mas não equivalem a uma orquestra gravada. O MIDI/partitura pode ser regravado com biblioteca comercial ou músicos.

## Diferenças em relação ao storyboard
- Órbita do plano 11: 75° (não 120°), para manter o fundo de veludo e pousar exatamente no enquadramento da assinatura.
- Plano 7: os flocos se soltam e giram; a "recondensação" virou a revelação do rótulo novo pelo anel de luz.
- Feixe de luz do plano 1 composto (volume em Cycles na CPU custaria várias vezes o render).

## Como reproduzir
```bash
cd producoes/vinho-sao-jorge/3d
/opt/blender/blender-4.5.17-linux-x64/blender -b --python planos/p08_impacto.py -- --assar 1
/opt/blender/blender-4.5.17-linux-x64/blender -b --python planos/p05_manto.py -- --assar 1
./fila_render.sh p01_pedra:1:144 p03_armadura:1:60 p04_espadas:1:60 p05_manto:1:36 p06_transformacao:1:144 p08_impacto:1:24 p09_detalhes:1:60 p10_cavaleiro:1:48 p11_orbita:1:48 p12_assinatura:1:1
./publicar_quadros.sh
python3 ../audio/compor_trilha.py && cp ../audio/mix-final.wav ../../../public/producoes/vinho-sao-jorge/audio/
cd ../../.. && npx remotion render vinho-sao-jorge-9x16 out/vinho-sao-jorge-9x16.mp4
```

## Verificação do master
- 1080×1920, 24 fps, 32,0 s, H.264 + AAC; áudio no MP4: **−14,1 LUFS** integrado, pico −1,0 dBFS.
- 625 quadros 3D renderizados em Cycles (CPU), 24–32 amostras + OIDN.
- Ajustes de composição: espadas com meio-tom erguido; armadura com mais contraste e push-in de 6% (o aço saiu chapado no render).
