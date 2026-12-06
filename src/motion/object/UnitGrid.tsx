/**
 * UnitGrid — grade de unidades que vai "enchendo" (lugares, vagas, pessoas).
 * Representa quantidade de forma literal: 1.000 vagas = 1.000 ícones.
 * Desenhada em SVG (um único elemento), leve mesmo com milhares de unidades.
 *
 * Origem: pedido de "elementos que representem quantidade" / contadores
 * nas produções publicitárias; complementa RollingNumber.
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { resolveEasing, type EasingInput } from "../easing";
import { useMotion } from "../MotionProvider";

export type UnitGridProps = {
  readonly count: number;
  readonly columns: number;
  /** Largura total em px de design. */
  readonly width?: number;
  /** Folga entre células (fração da célula). */
  readonly gap?: number;
  /** Enchimento: [início, duração] em segundos. */
  readonly fill?: [number, number];
  readonly easing?: EasingInput;
  /** Ordem de enchimento. */
  readonly order?: "rows" | "random" | "center";
  readonly colorOn?: string;
  readonly colorOff?: string;
  /** Forma: "dot", "square" ou um path SVG em viewBox 0 0 24 24. */
  readonly shape?: "dot" | "square" | string;
  /** Cada unidade "salta" ao acender (fração do tamanho). */
  readonly pop?: number;
  readonly seed?: string;
};

export const UnitGrid: React.FC<UnitGridProps> = ({
  count,
  columns,
  width = 900,
  gap = 0.22,
  fill = [0, 1.5],
  easing = "enter",
  order = "random",
  colorOn,
  colorOff,
  shape = "dot",
  pop = 0.5,
  seed = "grid",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const rows = Math.ceil(count / columns);
  const cell = 24;
  const W = columns * cell;
  const H = rows * cell;
  const rank = useMemo(() => {
    const idx = Array.from({ length: count }, (_, i) => i);
    const key = (i: number) => {
      if (order === "rows") return i;
      if (order === "center") {
        const c = i % columns;
        const r = Math.floor(i / columns);
        return Math.hypot(c - columns / 2, (r - rows / 2) * 1.2) + random(`${seed}${i}`) * 3;
      }
      return random(`${seed}${i}`);
    };
    const sorted = [...idx].sort((a, b) => key(a) - key(b));
    const out = new Array<number>(count);
    sorted.forEach((i, k) => (out[i] = k / count));
    return out;
  }, [columns, count, order, rows, seed]);
  const p = resolveEasing(easing)(
    Math.min(1, Math.max(0, (t - fill[0]) / Math.max(0.001, m.dur(fill[1])))),
  );
  const on = colorOn ?? m.palette.accent;
  const off = colorOff ?? m.palette.muted;
  const s = cell * (1 - gap);
  const lit = p * 1.0001;
  return (
    <svg width={m.px(width)} height={(m.px(width) * H) / W} viewBox={`0 0 ${W} ${H}`}>
      {rank.map((r, i) => {
        const c = i % columns;
        const row = Math.floor(i / columns);
        const isOn = r < lit;
        // salto curto logo depois de acender
        const age = isOn ? (lit - r) * 12 : 0;
        const k = isOn ? 1 + pop * Math.max(0, 1 - age) * Math.sin(Math.min(1, age) * Math.PI) : 1;
        const cx = c * cell + cell / 2;
        const cy = row * cell + cell / 2;
        const size = s * k;
        const fillColor = isOn ? on : off;
        if (shape === "dot") return <circle key={i} cx={cx} cy={cy} r={size / 2} fill={fillColor} />;
        if (shape === "square")
          return <rect key={i} x={cx - size / 2} y={cy - size / 2} width={size} height={size} rx={size * 0.18} fill={fillColor} />;
        return (
          <path key={i} d={shape} fill={fillColor} transform={`translate(${cx - size / 2} ${cy - size / 2}) scale(${size / 24})`} />
        );
      })}
    </svg>
  );
};
