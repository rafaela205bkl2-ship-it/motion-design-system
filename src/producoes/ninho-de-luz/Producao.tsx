/**
 * Produção "Ninho de Luz" — canção de ninar do pintinho Andrei (16:9, YouTube).
 *
 * - Cortes, legendas e movimentos: producoes/ninho-de-luz/plano.py (fonte única).
 * - Os clipes de cada cena são gerados por scripts/animar-cenas.py.
 * - Aqui entram as camadas por cima: partículas, título, legenda e encerramento.
 */
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Captions,
  MotionProvider,
  Particles,
  TextReveal,
  createTheme,
  progressAt,
  textPresets,
  useLayout,
  type ParticleKind,
} from "../../motion";
import {
  ProducaoGenerica,
  duracaoProducao,
  type CenaProps,
} from "../_runtime/ProducaoGenerica";
import type { TimelineProducao } from "../_runtime/types";
import cenasJson from "./cenas.json";
import legendas from "./legendas.json";
import timelineJson from "./timeline.json";

const timeline = timelineJson as TimelineProducao;

export const DURACAO = duracaoProducao(timeline);

const baloo = loadFont("normal", {
  weights: ["600", "800"],
  subsets: ["latin", "latin-ext"],
});

export const tema = createTheme("calmo", {
  palette: { ink: "#FFFFFF", accent: "#FFD76A" },
  fonts: { display: baloo.fontFamily },
});

type CenaExtra = { id: string; particulas?: string[]; memoria?: boolean };
const extras = new Map(
  (cenasJson.cenas as unknown as CenaExtra[]).map((c) => [c.id, c]),
);

const QUANTIDADE: Record<ParticleKind, number> = {
  dust: 26,
  petals: 16,
  sparkles: 34,
  fireflies: 20,
  stars: 26,
};

/** Clipe animado + partículas da cena. Memórias ganham luz dourada e vinheta clara. */
export const CenaVideo: React.FC<CenaProps> = ({ cena, slug }) => {
  const extra = extras.get(cena.id);
  return (
    <MotionProvider theme={tema}>
      <AbsoluteFill style={{ backgroundColor: "#0B1230" }}>
        <Video
          src={staticFile(`producoes/${slug}/${cena.video}`)}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
        {extra?.memoria ? (
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(255,214,130,0.10) 45%, rgba(255,236,196,0.85) 100%)",
            }}
          />
        ) : null}
        {(extra?.particulas ?? []).map((k) => (
          <Particles
            key={k}
            kind={k as ParticleKind}
            count={QUANTIDADE[k as ParticleKind]}
            seed={cena.id}
            // estrelas só no céu
            area={k === "stars" ? [0, 0, 1, 0.45] : undefined}
          />
        ))}
      </AbsoluteFill>
    </MotionProvider>
  );
};

const cenas = Object.fromEntries(timeline.cenas.map((c) => [c.id, CenaVideo]));

/** Letreiro de abertura/encerramento, com sombra para ler sobre qualquer fundo. */
export const Letreiro: React.FC<{
  readonly texto: string;
  readonly size: number;
  readonly topo: number;
  readonly sai: number;
  readonly cor?: string;
}> = ({ texto, size, topo, sai, cor }) => {
  const { px } = useLayout();
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        paddingTop: px(topo),
        filter: `drop-shadow(0 ${px(4)}px ${px(10)}px rgba(40,20,0,0.55))`,
      }}
    >
      <TextReveal
        {...textPresets.suave}
        text={texto}
        size={size}
        color={cor}
        maxWidth={1600}
        exitAt={sai}
      />
    </AbsoluteFill>
  );
};

/** Escurece suavemente no fim, junto com a música. */
const Apaga: React.FC<{ readonly inicio: number; readonly fim: number }> = ({
  inicio,
  fim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#050A1E",
        opacity: progressAt(frame, fps, inicio, fim - inicio, "wipeSmooth"),
      }}
    />
  );
};

export const Producao: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = (seg: number) => Math.round(seg * fps);
  return (
    <AbsoluteFill>
      <ProducaoGenerica timeline={timeline} cenas={cenas} />
      <MotionProvider theme={tema}>
        <Sequence from={s(0.3)} durationInFrames={s(3.9)} name="Título">
          <Letreiro texto="Ninho de *Luz*" size={190} topo={90} sai={3.4} />
        </Sequence>
        <Sequence from={s(5.3)} durationInFrames={s(2.9)} name="Abertura 1">
          <Letreiro texto="O sol acordou..." size={96} topo={80} sai={2.5} />
        </Sequence>
        <Sequence from={s(8.4)} durationInFrames={s(3.4)} name="Abertura 2">
          <Letreiro
            texto="abre as asinhas devagar, *Andrei*."
            size={92}
            topo={60}
            sai={2.9}
          />
        </Sequence>
        <Captions cues={legendas} size={62} bottom={70} />
        <Sequence from={s(172.2)} name="Encerramento">
          <Letreiro texto="Bons *sonhos*" size={170} topo={330} sai={6} />
        </Sequence>
        <Apaga inicio={175.8} fim={179.4} />
      </MotionProvider>
    </AbsoluteFill>
  );
};
