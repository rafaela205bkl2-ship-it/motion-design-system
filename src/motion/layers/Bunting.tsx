/** Varal de bandeirolas: cai do alto, balança e assenta. Cortes de papel, sem imagem. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useMotion } from "../MotionProvider";

export type BuntingProps = {
  readonly colors: readonly string[];
  /** Alturas das pontas esquerda e direita, em px de design. */
  readonly from?: number;
  readonly to?: number;
  /** Barriga do varal em px de design. */
  readonly sag?: number;
  readonly count?: number;
  readonly size?: number;
  /** Instante da entrada, em segundos. */
  readonly at?: number;
  readonly outline?: string;
};

export const Bunting: React.FC<BuntingProps> = ({
  colors,
  from = 40,
  to = 90,
  sag = 120,
  count = 11,
  size = 104,
  at = 0,
  outline = "#1A0D06",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const { width: W, height: H } = useVideoConfig();
  const t = Math.max(0, frame / m.fps - at);
  const queda = 1 - Math.exp(-t * 11) * Math.cos(t * 13);
  const barriga = sag * (1 + 0.5 * Math.exp(-t * 4) * Math.sin(t * 12));
  const y = (u: number) =>
    m.px(
      from + (to - from) * u + 4 * barriga * u * (1 - u) - (1 - queda) * 460,
    );
  const x = (u: number) => W * (-0.03 + 1.06 * u);
  const s = m.px(size);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        <path
          d={`M${Array.from({ length: 41 }, (_, i) => `${x(i / 40)} ${y(i / 40)}`).join("L")}`}
          fill="none"
          stroke={outline}
          strokeWidth={m.px(5)}
        />
        {Array.from({ length: count }, (_, i) => {
          const u = (i + 0.5) / count;
          const g =
            7 * Math.sin(t * 5 + i * 0.9) +
            34 * Math.exp(-t * 3.2) * Math.sin(t * 15 + i * 0.5);
          return (
            <g key={i} transform={`translate(${x(u)} ${y(u)}) rotate(${g})`}>
              <path
                d={`M${-s * 0.4} 0H${s * 0.4}V${s * 1.1}L0 ${s * 0.76}L${-s * 0.4} ${s * 1.1}Z`}
                fill={colors[i % colors.length]}
                stroke={outline}
                strokeWidth={m.px(5)}
                strokeLinejoin="round"
              />
              <path
                d={`M${s * 0.4} 0V${s * 1.1}L${s * 0.2} ${s * 0.93}V0Z`}
                fill={outline}
                opacity={0.16}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
