/**
 * Botão que nasce de um círculo e se abre numa pílula; o conteúdo surge depois
 * (observado em ref-004, ~6,5–7,3 s). `icon` fica no círculo; `children`, na parte que abre.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { overshootProgress } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";

export type PillRevealProps = {
  readonly icon?: React.ReactNode;
  readonly children: React.ReactNode;
  /** Largura final e altura, em px de design. */
  readonly width?: number;
  readonly height?: number;
  readonly delay?: number;
  /** Segundos entre o círculo surgir e abrir. */
  readonly hold?: number;
  /** Duração da abertura, em segundos. */
  readonly duration?: number;
  readonly overshoot?: number;
  readonly color?: string;
  /** Instantes (s) em que o botão "pulsa", chamando o toque. */
  readonly pulses?: number[];
  readonly speed?: number;
  readonly style?: React.CSSProperties;
};

export const PillReveal: React.FC<PillRevealProps> = ({
  icon,
  children,
  width = 880,
  height = 190,
  delay = 0,
  hold = 0.18,
  duration = 0.5,
  overshoot = 0.03,
  color,
  pulses = [],
  speed = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const d = m.dur(duration, speed);
  const pop = overshootProgress({
    frame: frame - delay * m.fps,
    fps: m.fps,
    durationInFrames: d * m.fps,
    amount: overshoot,
  });
  const openAt = delay + hold;
  const open = overshootProgress({
    frame: frame - openAt * m.fps,
    fps: m.fps,
    durationInFrames: d * m.fps,
    amount: overshoot,
  });
  const inner = progressAt(frame, m.fps, openAt + d * 0.45, d * 0.8, "enter");
  const pulse = pulses.reduce((a, at) => {
    const q = progressAt(frame, m.fps, at, 0.4, "linear");
    return a + Math.sin(q * Math.PI);
  }, 0);
  const h = m.px(height);
  const w = h + (m.px(width) - h) * open;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: h / 2,
        background: color ?? m.palette.ink,
        scale: String(pop * (1 + 0.035 * pulse)),
        opacity: Math.min(1, pop * 3),
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          width: h,
          height: h,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
        }}
      >
        {icon}
      </div>
      <div
        style={{
          position: "absolute",
          left: h,
          width: m.px(width) - h * 1.3,
          height: h,
          display: "grid",
          placeItems: "center start",
          opacity: inner,
          filter: inner < 1 ? `blur(${m.blur(16) * (1 - inner)}px)` : undefined,
          translate: `${m.dist(40) * (1 - inner)}px 0px`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
