/**
 * Shorts verticais (9:16) de "Ninho de Luz": trechos da música com enquadramento
 * próprio. Cortes e câmera: producoes/ninho-de-luz/shorts.py (fonte única).
 */
import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  staticFile,
  useVideoConfig,
} from "remotion";
import { Captions, MotionProvider } from "../../motion";
import {
  ProducaoGenerica,
  duracaoProducao,
} from "../_runtime/ProducaoGenerica";
import type { CenaRoteiro, TimelineProducao } from "../_runtime/types";
import { CenaVideo, Letreiro, tema } from "./Producao";
import dados from "./shorts.json";

type DadosShort = {
  id: string;
  /** Ponto da música em que o trecho começa (s). */
  inicio: number;
  duracao: number;
  cenas: CenaRoteiro[];
  legendas: { text: string; start: number; end: number }[];
};

export const SHORTS = dados.shorts as DadosShort[];

const linha = (s: DadosShort): TimelineProducao => ({
  titulo: `Ninho de Luz (${s.id})`,
  slug: "ninho-de-luz",
  fps: 30,
  estilo: "calmo",
  trilha: null,
  cenas: s.cenas,
});

export const duracaoShort = (s: DadosShort) => duracaoProducao(linha(s));

export const Short: React.FC<{ readonly id: string }> = ({ id }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const s = SHORTS.find((x) => x.id === id) ?? SHORTS[0];
  const seg = (t: number) => Math.round(t * fps);
  const final = durationInFrames - seg(2.6);
  return (
    <AbsoluteFill>
      <ProducaoGenerica
        timeline={linha(s)}
        cenas={Object.fromEntries(s.cenas.map((c) => [c.id, CenaVideo]))}
      />
      <Audio
        src={staticFile("producoes/ninho-de-luz/audio/ninho-de-luz.mp3")}
        trimBefore={seg(s.inicio)}
        volume={(f) =>
          interpolate(
            f,
            [0, 4, durationInFrames - seg(0.9), durationInFrames - 1],
            [0, 1, 1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )
        }
      />
      <MotionProvider theme={tema}>
        <Sequence durationInFrames={seg(3)} name="Título">
          <Letreiro texto="Ninho de *Luz*" size={150} topo={165} sai={2.4} />
        </Sequence>
        <Captions cues={s.legendas} size={74} bottom={420} />
        <Sequence from={final} name="Convite">
          <Letreiro
            // no short-2 o texto cai sobre o pintinho: amarelo não teria leitura
            texto={
              s.id === "short-2"
                ? "Música completa\nno canal"
                : "Música completa\n*no canal*"
            }
            size={100}
            topo={175}
            sai={9}
          />
        </Sequence>
      </MotionProvider>
    </AbsoluteFill>
  );
};
