/**
 * RayBurst — raios (sunburst) girando a partir de um ponto, abrindo do centro.
 * Fundo de celebração/destaque em cor chapada.
 *
 * Origem: fundo de raios em referência de tipografia cinética do Drive
 * (REFERENCIAS/ScreenRecording 01-36-12, quadro final verde com raios);
 * complementa ColorBloom e KineticType nos momentos de energia.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useLayout } from "../../lib/layout";
import { progressAt, useMotion } from "../MotionProvider";

export type RayBurstProps = {
  readonly rays?: number;
  readonly color?: string;
  /** Fração de cada setor ocupada pelo raio (0–1). */
  readonly fill?: number;
  readonly origin?: [number, number];
  /** Graus por segundo. */
  readonly spin?: number;
  /** Abertura: [início, duração] em segundos. */
  readonly open?: [number, number];
  readonly opacity?: number;
};

export const RayBurst: React.FC<RayBurstProps> = ({
  rays = 18,
  color,
  fill = 0.5,
  origin = [0.5, 0.5],
  spin = 12,
  open = [0, 0.5],
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const { width, height } = useLayout();
  const t = frame / m.fps;
  const p = progressAt(frame, m.fps, open[0], m.dur(open[1]), "enterStrong");
  const cx = origin[0] * width;
  const cy = origin[1] * height;
  const R = Math.hypot(width, height) * p;
  const step = (Math.PI * 2) / rays;
  const rot = (t * spin * Math.PI) / 180;
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {Array.from({ length: rays }).map((_, i) => {
          const a0 = i * step + rot;
          const a1 = a0 + step * fill;
          return (
            <path
              key={i}
              d={`M${cx} ${cy} L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} L${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`}
              fill={color ?? m.palette.accent}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
