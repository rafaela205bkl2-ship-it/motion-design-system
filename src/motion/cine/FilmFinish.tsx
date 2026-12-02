/**
 * FilmFinish — acabamento de película sobre a imagem: granulação viva, vinheta, aquecimento suave
 * e fades de/para uma cor. Vai por cima de tudo (camada final).
 *
 * Origem: direção de fotografia da produção do Vinho São Jorge (low key, "grão de filme leve");
 * a granulação segue a técnica do Backdrop (feTurbulence com semente por quadro, meia resolução).
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type FilmFinishProps = {
  /** Granulação (0–1). */
  readonly grain?: number;
  /** Vinheta (0–1). */
  readonly vignette?: number;
  /** Cor de aquecimento em soft-light e sua força (0–1). */
  readonly tint?: string;
  readonly tintAmount?: number;
  /** Fade de entrada a partir da cor, em segundos (0 = sem). */
  readonly fadeIn?: number;
  /** Início e duração do fade de saída, em segundos. */
  readonly fadeOutAt?: number;
  readonly fadeOut?: number;
  readonly fadeColor?: string;
};

export const FilmFinish: React.FC<FilmFinishProps> = ({
  grain = 0.1,
  vignette = 0.35,
  tint,
  tintAmount = 0.12,
  fadeIn = 0,
  fadeOutAt,
  fadeOut = 0,
  fadeColor = "#000",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const fin = fadeIn > 0 ? interpolate(t, [0, fadeIn], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const fout =
    fadeOutAt !== undefined && fadeOut > 0
      ? interpolate(t, [fadeOutAt, fadeOutAt + fadeOut], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;
  const fade = Math.max(fin, fout);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {tint ? <AbsoluteFill style={{ background: tint, opacity: tintAmount, mixBlendMode: "soft-light" }} /> : null}
      {vignette > 0 ? (
        <AbsoluteFill
          style={{ background: `radial-gradient(ellipse at 50% 46%, transparent 48%, rgba(0,0,0,${vignette}) 100%)` }}
        />
      ) : null}
      {grain > 0 ? (
        <AbsoluteFill style={{ opacity: grain, mixBlendMode: "overlay" }}>
          <svg width="50%" height="50%" style={{ display: "block", scale: "2", transformOrigin: "0 0" }}>
            <filter id={`film-grain-${frame % 8}`} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency={1.3 / m.unit} numOctaves={2} seed={frame % 8} stitchTiles="stitch" />
              <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.7 -0.35" />
            </filter>
            <rect width="100%" height="100%" filter={`url(#film-grain-${frame % 8})`} />
          </svg>
        </AbsoluteFill>
      ) : null}
      {fade > 0 ? <AbsoluteFill style={{ background: fadeColor, opacity: fade }} /> : null}
    </AbsoluteFill>
  );
};
