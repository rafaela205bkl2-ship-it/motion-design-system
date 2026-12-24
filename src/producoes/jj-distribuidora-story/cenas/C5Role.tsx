/** "Rolê bom começa aqui." — "parará, pá, pá": um chicote vertical por batida. */
import React, { useId } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import {
  PosterType,
  progressAt,
  SparklingLiquid,
  useMotion,
} from "../../../motion";
import { COR, FPS, INICIO } from "../marca";
import { arquivo, Em, Palco } from "./comum";

const q = (global: number) => global - INICIO.c5;
const CORTE = { bom: q(248), aqui: q(260) };

/** Painel que entra por chicote vertical, com borrão no eixo do movimento. */
const Painel: React.FC<{
  readonly entra: number;
  readonly sai?: number;
  readonly children: React.ReactNode;
}> = ({ entra, sai, children }) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const dur = 6;
  // o pico do movimento cai no quadro da batida
  const p =
    entra <= 0
      ? 1
      : progressAt(frame, FPS, (entra - 3) / FPS, dur / FPS, "camera");
  const s =
    sai === undefined
      ? 0
      : progressAt(frame, FPS, (sai - 3) / FPS, dur / FPS, "camera");
  if (p <= 0 || s >= 1) return null;
  const mov = p < 1 ? p : s;
  const sigma = m.px(95) * Math.sin(Math.PI * mov);
  return (
    <AbsoluteFill
      style={{
        translate: `0 ${(1 - p - s) * 100}%`,
        filter: sigma > 1 ? `url(#${id})` : undefined,
      }}
    >
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={id} x="0" y="-15%" width="100%" height="130%">
          <feGaussianBlur stdDeviation={`0 ${sigma}`} />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

const Clipe: React.FC<{
  readonly src: string;
  readonly total: number;
  readonly de: number;
}> = ({ src, total, de }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ scale: String(1.16 - 0.004 * Math.max(0, frame - de)) }}
    >
      <Img
        src={arquivo(
          `quadros/${src}-${String(Math.min(total, Math.max(0, frame - de) + 1)).padStart(2, "0")}.jpg`,
        )}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(60,18,0,0) 35%, rgba(60,18,0,.6) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const letreiro = {
    enter: "slam",
    duration: 0.24,
    color: COR.espuma,
    extrude: 20,
  } as const;
  return (
    <>
      <Painel entra={0} sai={CORTE.bom}>
        <Clipe src="chope" total={24} de={0} />
        <Em y={700}>
          <PosterType
            {...letreiro}
            delay={(q(236) - 3) / FPS}
            lines={[{ text: "ROLÊ", size: 500 }]}
          />
        </Em>
      </Painel>
      <Sequence from={CORTE.bom - 4} layout="none">
        <Deslocado por={CORTE.bom - 4} />
      </Sequence>
      <Painel entra={CORTE.aqui}>
        <AbsoluteFill style={{ background: COR.creme }} />
        <SparklingLiquid
          level={interpolate(frame, [CORTE.aqui, 57], [0.34, 1.12], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: (t) => t ** 1.5,
          })}
          foam={0.13}
          bubbles={1}
          turbulence={1}
          speed={2}
        />
        <Em y={560}>
          <PosterType
            enter="mask"
            delay={(CORTE.aqui - 4) / FPS}
            duration={0.3}
            stagger={0.014}
            color={COR.tinta}
            leading={0.9}
            lines={[
              { text: "COMEÇA", size: 290 },
              { text: "AQUI.", size: 455, at: 5 / FPS },
            ]}
          />
        </Em>
      </Painel>
    </>
  );
};

/** Trecho da garrafa, numa Sequence para o clipe começar do zero. */
const Deslocado: React.FC<{ readonly por: number }> = ({ por }) => (
  <Painel entra={CORTE.bom - por} sai={CORTE.aqui - por}>
    <Clipe src="garrafa" total={20} de={0} />
    <Em y={690}>
      <PosterType
        enter="slam"
        duration={0.24}
        color={COR.espuma}
        extrude={20}
        delay={(CORTE.bom - por - 2) / FPS}
        lines={[{ text: "BOM", size: 535 }]}
      />
    </Em>
  </Painel>
);

export const C5Role: React.FC = () => (
  <Palco fundo={COR.creme}>
    <Conteudo />
  </Palco>
);
