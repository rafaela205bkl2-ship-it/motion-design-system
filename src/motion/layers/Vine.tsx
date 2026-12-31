/**
 * Ramo botânico em traço fino que se desenha e abre folhas, como nas margens
 * de um impresso. Serve de moldura viva para cenas de fundo claro.
 */
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";

export type VineProps = {
  /** Comprimento e largura do ramo, em px de design. */
  readonly length?: number;
  readonly width?: number;
  readonly leaves?: number;
  readonly delay?: number;
  /** Duração do desenho, em segundos. */
  readonly duration?: number;
  readonly easing?: EasingInput;
  readonly speed?: number;
  readonly color?: string;
  readonly fill?: string;
  readonly strokeWidth?: number;
  /** Rotação em graus (0 = cresce para cima). */
  readonly rotate?: number;
  readonly flip?: boolean;
  readonly style?: React.CSSProperties;
};

export const Vine: React.FC<VineProps> = ({
  length = 900,
  width = 260,
  leaves = 9,
  delay = 0,
  duration = 2.4,
  easing = "camera",
  speed = 1,
  color,
  fill,
  strokeWidth = 2.5,
  rotate = 0,
  flip = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = progressAt(frame, m.fps, delay, duration / speed, easing);
  const stroke = color ?? m.palette.accent;
  const point = useMemo(
    () => (t: number) => ({
      x: width / 2 + Math.sin(t * Math.PI * 1.7) * width * 0.2,
      y: length * (1 - t),
    }),
    [length, width],
  );
  const N = 48;
  const d = Array.from({ length: N + 1 }, (_, i) => {
    const q = point((i / N) * Math.max(p, 0.0001));
    return `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  }).join(" ");
  const sway = Math.sin((frame / m.fps) * 0.9) * 1.2;
  return (
    <svg
      viewBox={`0 0 ${width} ${length}`}
      width={m.px(width)}
      height={m.px(length)}
      style={{
        position: "absolute",
        overflow: "visible",
        transformOrigin: "50% 100%",
        rotate: `${rotate + sway}deg`,
        scale: flip ? "-1 1" : undefined,
        opacity: p > 0 ? 1 : 0,
        ...style,
      }}
    >
      <path d={d} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
      {Array.from({ length: leaves }, (_, i) => {
        const t = 0.12 + (0.86 * i) / Math.max(1, leaves - 1);
        const s = Math.min(1, Math.max(0, (p - t * 0.9) / 0.14));
        if (s <= 0) return null;
        const q = point(t);
        const side = i % 2 ? 1 : -1;
        const last = i === leaves - 1;
        const L = width * (0.42 - 0.12 * t);
        const W = L * 0.24;
        return (
          <g
            key={i}
            transform={`translate(${q.x} ${q.y}) rotate(${last ? 0 : side * 52}) scale(${s})`}
          >
            <path
              d={`M0 0 C ${W} ${-L * 0.3}, ${W} ${-L * 0.7}, 0 ${-L} C ${-W} ${-L * 0.7}, ${-W} ${-L * 0.3}, 0 0 Z`}
              fill={fill ?? m.palette.accent2}
              fillOpacity={0.35}
              stroke={stroke}
              strokeWidth={strokeWidth * 0.8}
            />
            <path
              d={`M0 0 L0 ${-L * 0.82}`}
              stroke={stroke}
              strokeWidth={strokeWidth * 0.5}
            />
          </g>
        );
      })}
    </svg>
  );
};
