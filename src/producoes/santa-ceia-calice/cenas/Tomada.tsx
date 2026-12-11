/**
 * Cena de uma tomada: a pessoa real (trecho de videos/tomadas.mp4) e,
 * opcionalmente, a metamorfose para Jesus na estética da Santa Ceia (MatchCut).
 *
 * Tudo o que muda por cena fica em PLANOS (abaixo). Para trocar o provisório
 * (a imagem de referência) pelo clipe gerado por IA, preencha `clipe` com o
 * caminho do vídeo em public/producoes/santa-ceia-calice/ (ex.: "videos/jesus-a.mp4").
 */
import { Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DustMotes,
  FlickerLights,
  Layer,
  MatchCut,
  MotionProvider,
  Sway,
  type MatchCutVariant,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";

/** Enquadramento: o ponto (fx, fy) da imagem, em fração, vai para (sx, sy) da tela, com escala `scale`. */
type Quadro = {
  scale: number;
  fx: number;
  fy: number;
  sx?: number;
  sy?: number;
  /** Aumento de escala ao longo do plano (0.06 = push-in de 6%). */
  push?: number;
};

type Plano = {
  /** Início do trecho no material original, em segundos. */
  inicio: number;
  real: Quadro;
  transforma?: {
    /** Instante do corte, em segundos desde o início da cena. */
    at: number;
    variant: MatchCutVariant;
    /** Clipe gerado por IA (vídeo). Vazio = imagem de referência provisória. */
    clipe?: string;
    quadro: Quadro;
  };
  /** Fade para o escuro quente no fim da cena (segundos). */
  fadeOut?: number;
};

/** Proporção da imagem de referência (1357 × 736). */
const PROPORCAO_REF = 1357 / 736;

/** Caixa com a proporção da imagem, cobrindo o quadro: frações = frações da imagem. */
const Placa: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => (
  <AbsoluteFill style={{ alignItems: "center", overflow: "hidden" }}>
    <div
      style={{
        position: "relative",
        height: "100%",
        aspectRatio: String(PROPORCAO_REF),
        flexShrink: 0,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

/**
 * Jesus provisório "vivo": a imagem de referência separada em camadas
 * (fundo reconstruído, figura, cabeça, mão com o cálice) e animada só com a
 * biblioteca: paralaxe (Layer), respiração/aceno/mão (Sway), velas
 * (FlickerLights) e poeira na luz (DustMotes). Não fala nem gesticula:
 * para isso, use o clipe gerado por IA (`clipe`).
 */
const JesusVivo: React.FC<{ readonly slug: string }> = ({ slug }) => {
  const img = (f: string) => (
    <Img
      src={staticFile(`producoes/${slug}/imagens/${f}`)}
      style={{ ...cobre, position: "absolute", inset: 0 }}
    />
  );
  return (
    <Placa>
      <Layer depth={0.5} blur={0} drift={10} driftAngle={180} driftPeriod={9}>
        {img("jesus-fundo.jpg")}
        <FlickerLights
          lights={[
            { x: 0.144, y: 0.288, size: 70, strength: 0.55 },
            { x: 0.507, y: 0.31, size: 60, strength: 0.5 },
            { x: 0.855, y: 0.258, size: 70, strength: 0.55 },
            { x: 0.215, y: 0.614, size: 60, strength: 0.6 },
            { x: 0.927, y: 0.584, size: 60, strength: 0.6 },
            { x: 0.03, y: 0.3, size: 260, strength: 0.18, color: "#FFE0B0" },
          ]}
        />
      </Layer>
      <Layer depth={0} drift={10} driftAngle={180} driftPeriod={9}>
        <Sway pivot={[0.66, 1]} period={3.6} scale={0.006} vertical>
          {img("jesus-figura.png")}
          <Sway
            pivot={[0.634, 0.53]}
            period={4.8}
            phase={0.3}
            rotate={0.9}
            x={1.5}
            delay={0.2}
          >
            {img("jesus-cabeca.png")}
          </Sway>
          <Sway pivot={[0.35, 0.6]} period={3} phase={0.6} y={-4} rotate={0.4}>
            {img("jesus-mao.png")}
          </Sway>
        </Sway>
      </Layer>
      <DustMotes
        area={[0, 0.05, 0.7, 0.75]}
        count={45}
        size={5}
        opacity={0.5}
      />
    </Placa>
  );
};

export const PLANOS: Record<string, Plano> = {
  // T1 — homem de terno escuro → Jesus A (plano médio, mesma pose)
  "cena-1": {
    inicio: 0,
    real: { scale: 1, fx: 0.5, fy: 0.5, push: 0.03 },
    transforma: {
      at: 1.1,
      variant: "negativo",
      quadro: {
        scale: 1.02,
        fx: 0.62,
        fy: 0.4,
        sx: 0.64,
        sy: 0.38,
        push: 0.05,
      },
    },
  },
  // T2 — senhora (respiro): reenquadramento fechado com push-in lento
  "cena-2": {
    inicio: 76 / 30,
    real: { scale: 1.4, fx: 0.55, fy: 0.42, push: 0.05 },
  },
  // T3 — homem de terno azul → Jesus B (momento principal)
  "cena-3": {
    inicio: 122 / 30,
    real: { scale: 1, fx: 0.5, fy: 0.5, push: 0.03 },
    transforma: {
      at: 1.0,
      variant: "negativo",
      quadro: {
        scale: 1.36,
        fx: 0.4,
        fy: 0.5,
        sx: 0.31,
        sy: 0.338,
        push: 0.05,
      },
    },
  },
  // T4 — jovem (respiro): close na mão e no cálice
  "cena-4": {
    inicio: 213 / 30,
    real: { scale: 1.8, fx: 0.42, fy: 0.42, push: 0.04 },
  },
  // T5 — jovem de terno → Jesus C (final, dissolve com brilho quente)
  "cena-5": {
    inicio: 254 / 30,
    real: { scale: 1, fx: 0.5, fy: 0.5, push: 0.02 },
    transforma: {
      at: 0.6,
      variant: "bloom",
      quadro: { scale: 1.3, fx: 0.55, fy: 0.42, push: 0.08 },
    },
    fadeOut: 0.6,
  },
};

const Enquadrado: React.FC<{
  readonly q: Quadro;
  /** Progresso 0→1 do plano, para o push-in. */
  readonly t: number;
  readonly children: React.ReactNode;
}> = ({ q, t, children }) => {
  const { width, height } = useVideoConfig();
  const s = q.scale * (1 + (q.push ?? 0) * t);
  const dx = ((q.sx ?? q.fx) - q.fx) * width;
  const dy = ((q.sy ?? q.fy) - q.fy) * height;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${q.fx * 100}% ${q.fy * 100}%`,
          transform: `translate(${dx}px, ${dy}px) scale(${s})`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const cobre = { width: "100%", height: "100%" } as const;

/** Pessoa real: cor fria e levemente dessaturada (contraste com o quente de Jesus). */
const Real: React.FC<{ slug: string; plano: Plano; t: number }> = ({
  slug,
  plano,
  t,
}) => {
  const { fps } = useVideoConfig();
  return (
    <Enquadrado q={plano.real} t={t}>
      <AbsoluteFill
        style={{ filter: "saturate(0.85) contrast(1.05) brightness(0.97)" }}
      >
        <Video
          src={staticFile(`producoes/${slug}/videos/tomadas.mp4`)}
          trimBefore={Math.round(plano.inicio * fps)}
          muted
          objectFit="cover"
          style={cobre}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: "#1E3A5C",
          mixBlendMode: "soft-light",
          opacity: 0.35,
        }}
      />
    </Enquadrado>
  );
};

/** Jesus: luz de vela quente, com cintilação suave e vinheta. */
const Jesus: React.FC<{
  slug: string;
  tr: NonNullable<Plano["transforma"]>;
  t: number;
}> = ({ slug, tr, t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  // cintilação de vela: soma de senoides (determinística)
  const flicker =
    1 + 0.022 * Math.sin(s * 13.1) + 0.014 * Math.sin(s * 7.3 + 1.7);
  return (
    <AbsoluteFill style={{ background: "#120A05" }}>
      <Enquadrado q={tr.quadro} t={t}>
        <AbsoluteFill
          style={{
            filter: `sepia(0.12) saturate(1.06) contrast(1.05) brightness(${flicker})`,
          }}
        >
          {tr.clipe ? (
            <Video
              src={staticFile(`producoes/${slug}/${tr.clipe}`)}
              muted
              objectFit="cover"
              style={cobre}
            />
          ) : (
            <JesusVivo slug={slug} />
          )}
        </AbsoluteFill>
      </Enquadrado>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 55% 45%, #00000000 45%, #120A05CC 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Tomada: React.FC<CenaProps> = ({ cena, slug, tema }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = Math.round(cena.duracao * fps);
  const plano = PLANOS[cena.id];
  const t = frame / Math.max(1, durationInFrames - 1);
  const real = <Real slug={slug} plano={plano} t={t} />;
  const tr = plano.transforma;
  const fade = plano.fadeOut
    ? interpolate(
        frame,
        [durationInFrames - plano.fadeOut * fps, durationInFrames - 1],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;
  return (
    <MotionProvider theme={tema}>
      <AbsoluteFill style={{ background: "#000" }}>
        {tr ? (
          <MatchCut
            at={tr.at}
            variant={tr.variant}
            before={real}
            after={<Jesus slug={slug} tr={tr} t={t} />}
          />
        ) : (
          real
        )}
        {fade > 0 ? (
          <AbsoluteFill style={{ background: "#0D0704", opacity: fade }} />
        ) : null}
      </AbsoluteFill>
    </MotionProvider>
  );
};
