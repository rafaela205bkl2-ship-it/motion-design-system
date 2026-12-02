/**
 * LightShaft — feixe de luz atmosférico (janela alta de catedral) somado à imagem.
 *
 * Origem: Plano 1 do Vinho São Jorge. O feixe volumétrico em Cycles custaria várias vezes o render
 * em CPU; aqui ele é composto (e declarado como composição), com borda suave e respiração lenta.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type LightShaftProps = {
  /** Origem do feixe (fração da tela) e inclinação em graus (0 = vertical para baixo). */
  readonly x?: number;
  readonly y?: number;
  readonly angle?: number;
  /** Largura no topo e na base, em px de design. */
  readonly width?: [number, number];
  readonly length?: number;
  readonly color?: string;
  readonly intensity?: number;
  /** Respiração (0–1). */
  readonly breathe?: number;
  readonly delay?: number;
  readonly fadeIn?: number;
  readonly fadeOutAt?: number;
  readonly fadeOut?: number;
};

export const LightShaft: React.FC<LightShaftProps> = ({
  x = 0.3,
  y = -0.05,
  angle = 18,
  width = [120, 420],
  length = 2200,
  color = "255,222,170",
  intensity = 0.35,
  breathe = 0.15,
  delay = 0,
  fadeIn = 0.8,
  fadeOutAt,
  fadeOut = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps - delay;
  const env =
    interpolate(t, [0, fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
    (fadeOutAt !== undefined
      ? interpolate(t, [fadeOutAt, fadeOutAt + fadeOut], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1);
  const b = 1 - breathe + breathe * (0.5 + 0.5 * Math.sin(t * 0.9));
  const w0 = m.px(width[0]);
  const w1 = m.px(width[1]);
  const L = m.px(length);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: env * b * intensity }}>
      <div
        style={{
          position: "absolute",
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          width: w1,
          height: L,
          marginLeft: -w1 / 2,
          transformOrigin: "50% 0",
          rotate: `${-angle}deg`,
          clipPath: `polygon(${50 - (w0 / w1) * 50}% 0, ${50 + (w0 / w1) * 50}% 0, 100% 100%, 0 100%)`,
          background: `linear-gradient(to bottom, rgba(${color},0.9), rgba(${color},0.35) 55%, rgba(${color},0))`,
          filter: `blur(${m.px(28)}px)`,
        }}
      />
    </AbsoluteFill>
  );
};
