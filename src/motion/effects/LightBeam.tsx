/**
 * Feixe de luz: risco luminoso com cabeça brilhante que percorre uma linha
 * entre dois pontos e se apaga. Observado em vinheta esportiva (riscos
 * diagonais atrás do atleta) e nas artes esportivas com feixe diagonal.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { mixHex } from "../themes";
import { progressAt, useMotion } from "../MotionProvider";

export type LightBeamProps = {
  /** Pontos em px de design. */
  readonly from: readonly [number, number];
  readonly to: readonly [number, number];
  readonly at?: number;
  readonly duration?: number;
  readonly easing?: EasingInput;
  readonly color?: string;
  readonly thickness?: number;
  /** Comprimento do rastro (fração do percurso). */
  readonly trail?: number;
  readonly opacity?: number;
};

export const LightBeam: React.FC<LightBeamProps> = ({
  from,
  to,
  at = 0,
  duration = 0.7,
  easing = "camera",
  color = "#F2E53A",
  thickness = 7,
  trail = 0.55,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps, px } = useMotion();
  const p = progressAt(frame, fps, at, duration, easing);
  if (p <= 0 || p >= 1) return null;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const head = p * (1 + trail);
  const start = Math.max(0, head - trail);
  const end = Math.min(1, head);
  const w = (end - start) * len;
  const core = mixHex(color, "#FFFFFF", 0.8);
  const bar = (h: number, blur: number, c: string): React.CSSProperties => ({
    position: "absolute",
    left: 0,
    top: -px(h) / 2,
    width: px(w),
    height: px(h),
    borderRadius: px(h),
    background: `linear-gradient(90deg, transparent, ${c} 85%, ${core})`,
    filter: blur ? `blur(${px(blur)}px)` : undefined,
  });
  return (
    <AbsoluteFill
      style={{ mixBlendMode: "screen", opacity, pointerEvents: "none" }}
    >
      <div
        style={{
          position: "absolute",
          left: px(from[0] + dx * start),
          top: px(from[1] + dy * start),
          rotate: `${(Math.atan2(dy, dx) * 180) / Math.PI}deg`,
          transformOrigin: "0 0",
        }}
      >
        <div style={bar(thickness * 7, 22, color)} />
        <div style={bar(thickness, 1.5, core)} />
      </div>
    </AbsoluteFill>
  );
};
