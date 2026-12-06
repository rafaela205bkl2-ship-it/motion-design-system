/**
 * AnalogClock — relógio de ponteiros que pode acelerar o tempo:
 * os ponteiros vão de `from` a `to` (horas, ex.: 15 → 19) na duração dada.
 * Opcionalmente desenha um arco de progresso do intervalo percorrido.
 * Combine com Extrude3D para um relógio tridimensional.
 *
 * Origem: pedido de "relógios 3D com ponteiros acelerados" para falar de duração.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";

export type AnalogClockProps = {
  /** Diâmetro em px de design. */
  readonly size?: number;
  /** Hora inicial e final (decimal: 15.5 = 15h30). */
  readonly from?: number;
  readonly to?: number;
  readonly delay?: number;
  readonly duration?: number;
  readonly easing?: EasingInput;
  readonly faceColor?: string;
  readonly rimColor?: string;
  readonly handColor?: string;
  readonly accentColor?: string;
  /** Mostra o arco do intervalo percorrido. */
  readonly arc?: boolean;
  readonly arcColor?: string;
  /** Números 12/3/6/9 (fonte do tema). */
  readonly numerals?: boolean;
  readonly speed?: number;
};

export const AnalogClock: React.FC<AnalogClockProps> = ({
  size = 600,
  from = 0,
  to = 0,
  delay = 0,
  duration = 1.5,
  easing = "camera",
  faceColor,
  rimColor,
  handColor,
  accentColor,
  arc = false,
  arcColor,
  numerals = true,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = progressAt(frame, m.fps, delay, m.dur(duration, speed), easing);
  const h = from + (to - from) * p;
  const s = m.px(size);
  const hourDeg = ((h % 12) / 12) * 360;
  const minDeg = ((h % 1) * 360) % 360;
  const face = faceColor ?? m.palette.surface;
  const rim = rimColor ?? m.palette.ink;
  const hand = handColor ?? m.palette.ink;
  const acc = accentColor ?? m.palette.accent;
  // arco do intervalo (em minutos→ponteiro das horas)
  const a0 = ((from % 12) / 12) * Math.PI * 2;
  const a1 = ((h % 12) / 12) * Math.PI * 2 + (h - from >= 12 ? Math.PI * 2 : 0);
  const R = 40;
  const pt = (a: number) => [50 + R * Math.sin(a), 50 - R * Math.cos(a)];
  const [sx, sy] = pt(a0);
  const [ex, ey] = pt(Math.max(a0, a1 - 0.0001));
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <circle cx={50} cy={50} r={49} fill={rim} />
      <circle cx={50} cy={50} r={44.5} fill={face} />
      {arc && h > from ? (
        <path
          d={`M50 50 L${sx} ${sy} A${R} ${R} 0 ${large} 1 ${ex} ${ey} Z`}
          fill={arcColor ?? acc}
          opacity={0.35}
        />
      ) : null}
      {Array.from({ length: 60 }).map((_, i) => {
        const big = i % 5 === 0;
        const a = (i / 60) * Math.PI * 2;
        const r1 = big ? 36.5 : 39.5;
        return (
          <line
            key={i}
            x1={50 + r1 * Math.sin(a)}
            y1={50 - r1 * Math.cos(a)}
            x2={50 + 42 * Math.sin(a)}
            y2={50 - 42 * Math.cos(a)}
            stroke={hand}
            strokeWidth={big ? 1.6 : 0.6}
            strokeLinecap="round"
          />
        );
      })}
      {numerals
        ? [12, 3, 6, 9].map((n, i) => {
            const a = (i / 4) * Math.PI * 2;
            return (
              <text
                key={n}
                x={50 + 28.5 * Math.sin(a)}
                y={50 - 28.5 * Math.cos(a) + 3.6}
                textAnchor="middle"
                fontSize={10}
                fontFamily={m.theme.fonts.display}
                fontWeight={m.theme.weights.display}
                fill={hand}
              >
                {n}
              </text>
            );
          })
        : null}
      <g transform={`rotate(${hourDeg} 50 50)`}>
        <rect x={47.6} y={24} width={4.8} height={30} rx={2.4} fill={hand} />
      </g>
      <g transform={`rotate(${minDeg} 50 50)`}>
        <rect x={48.6} y={12} width={2.8} height={42} rx={1.4} fill={acc} />
      </g>
      <circle cx={50} cy={50} r={3.6} fill={acc} stroke={face} strokeWidth={1.2} />
    </svg>
  );
};
