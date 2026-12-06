/**
 * Mixagem: locução original + trilha do Drive + efeitos sonoros pontuais.
 *
 * - Voz: arquivo original, volume 1, só o silêncio inicial aparado (VOZ_OFFSET).
 * - Trilha ("Fundo Musical Corinho de fogo"): ~16 LU abaixo da voz, com fade no fim.
 * - Efeitos (public/audio/sfx, gerados por `npm run gerar-sfx`): só nos acentos,
 *   baixos, para não competir com a fala. Tempos no relógio da VOZ.
 * A normalização final para −14 LUFS é feita na entrega (ver producoes/vigilia-umadsal/ENTREGA.md).
 */
import { Audio } from "@remotion/media";
import React from "react";
import { interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { asset } from "./identidade";
import { DURACAO_TOTAL, FPS, VOZ_OFFSET, vozParaVideo } from "./tempos";

type Sfx =
  | "pop"
  | "ding"
  | "bolha"
  | "whoosh"
  | "impacto"
  | "carimbo"
  | "tique"
  | "toque"
  | "digitando"
  | "subida"
  | "brilho"
  | "glitch"
  | "contador"
  | "vibrar";

/** [tempo da voz (s), efeito, volume] */
export const EFEITOS: [number, Sfx, number][] = [
  // 1 — abertura
  [0.98, "impacto", 0.5],
  [2.6, "pop", 0.35],
  // 2 — meia-noite
  [3.25, "whoosh", 0.25],
  [4.7, "contador", 0.22],
  [6.08, "pop", 0.4],
  // 3 — Instagram
  [6.3, "whoosh", 0.3],
  [7.16, "pop", 0.45],
  [7.76, "ding", 0.25],
  [8.62, "whoosh", 0.35],
  // 4 — comentários e notificações
  [9.42, "bolha", 0.25],
  [9.58, "bolha", 0.22],
  [9.74, "bolha", 0.22],
  [9.9, "bolha", 0.2],
  [10.06, "bolha", 0.2],
  [10.22, "bolha", 0.2],
  [10.44, "vibrar", 0.35],
  [10.5, "ding", 0.22],
  [11.56, "impacto", 0.35],
  [11.6, "pop", 0.3],
  [11.72, "pop", 0.25],
  [11.84, "pop", 0.25],
  [11.98, "pop", 0.22],
  [12.1, "pop", 0.2],
  // 5 — vagas esgotadas
  [14.0, "whoosh", 0.3],
  [14.12, "impacto", 0.35],
  [14.48, "carimbo", 0.6],
  [14.5, "impacto", 0.45],
  // 6 — WhatsApp
  [15.55, "whoosh", 0.3],
  [16.0, "bolha", 0.22],
  [16.84, "pop", 0.45],
  [18.4, "bolha", 0.3],
  [19.72, "bolha", 0.3],
  [20.28, "bolha", 0.3],
  [20.64, "bolha", 0.3],
  [20.9, "bolha", 0.2],
  [21.0, "bolha", 0.18],
  [21.1, "bolha", 0.18],
  [21.2, "bolha", 0.18],
  [21.3, "vibrar", 0.25],
  // 7 — como assim / de tarde
  [21.76, "impacto", 0.45],
  [23.5, "whoosh", 0.3],
  [24.12, "brilho", 0.25],
  // 8 — quatro horas
  [25.45, "whoosh", 0.3],
  [26.1, "impacto", 0.5],
  [26.5, "contador", 0.25],
  [27.5, "carimbo", 0.5],
  // 9 — não entendi
  [28.15, "whoosh", 0.3],
  [28.7, "glitch", 0.18],
  // 10 — mil vagas
  [29.75, "contador", 0.3],
  [30.94, "impacto", 0.55],
  [31.56, "carimbo", 0.5],
  [31.9, "subida", 0.2],
  // 11 — galera
  [33.7, "whoosh", 0.3],
  [34.8, "whoosh", 0.28],
  [35.55, "whoosh", 0.26],
  // 12 — meu Deus do céu
  [36.85, "subida", 0.25],
  [36.92, "impacto", 0.55],
  [37.12, "pop", 0.3],
  [37.58, "pop", 0.3],
  [37.8, "impacto", 0.4],
  // 13 — botar mais gente
  [38.85, "whoosh", 0.25],
  [39.66, "pop", 0.3],
  [39.95, "pop", 0.3],
  [40.25, "pop", 0.28],
  [40.96, "impacto", 0.5],
  // 14 — pastor Rafael
  [42.3, "whoosh", 0.3],
  [42.5, "digitando", 0.3],
  [43.3, "bolha", 0.3],
  [43.6, "toque", 0.22],
  // 15 — tá complicado
  [45.1, "ding", 0.2],
  [46.54, "glitch", 0.25],
  [47.52, "glitch", 0.25],
  [48.5, "tique", 0.4],
  [48.86, "pop", 0.25],
  // 16 — incrível, maravilhoso
  [49.3, "whoosh", 0.25],
  [51.3, "brilho", 0.35],
  [51.32, "impacto", 0.3],
  [52.16, "pop", 0.4],
  // 17 — engajando
  [52.62, "whoosh", 0.3],
  [52.84, "subida", 0.22],
  [54.5, "ding", 0.25],
  // 18 — encerramento
  [55.4, "whoosh", 0.3],
  [57.24, "impacto", 0.5],
  [58.14, "impacto", 0.5],
  [58.88, "carimbo", 0.55],
  [59.3, "brilho", 0.35],
];

export const Mixagem: React.FC = () => {
  const { fps } = useVideoConfig();
  const fim = DURACAO_TOTAL;
  return (
    <>
      <Audio
        name="Locução"
        src={asset("audio/locucao.m4a")}
        trimBefore={Math.round(VOZ_OFFSET * FPS)}
        volume={1}
      />
      <Audio
        name="Trilha"
        src={asset("audio/trilha.mp3")}
        volume={(f) =>
          // −20,7 dB (≈ 16 LU abaixo da voz); entra em 0,4 s e sai nos 1,5 s finais
          0.092 *
          interpolate(f, [0, 0.4 * fps, fim - 1.5 * fps, fim], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      {EFEITOS.map(([t, nome, vol], i) => {
        const from = Math.max(0, Math.round(vozParaVideo(t) * fps));
        if (from >= fim) return null;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.min(fim - from, 2 * fps)} name={`sfx ${nome}`}>
            <Audio src={staticFile(`audio/sfx/${nome}.wav`)} volume={vol} />
          </Sequence>
        );
      })}
    </>
  );
};
