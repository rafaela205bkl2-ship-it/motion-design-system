/**
 * Revela o conteúdo da esquerda para a direita com borda suave, como se
 * estivesse sendo escrito. Para assinaturas e letreiros em imagem ou SVG
 * (para texto digitado, use TextReveal).
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion, type TimeValue } from "../MotionProvider";

export type WipeRevealProps = {
  readonly children: React.ReactNode;
  readonly delay?: number;
  readonly duration?: TimeValue;
  readonly easing?: EasingInput;
  /** Largura da borda suave, em % da largura do conteúdo. */
  readonly softness?: number;
  readonly speed?: number;
  readonly style?: React.CSSProperties;
};

export const WipeReveal: React.FC<WipeRevealProps> = ({
  children,
  delay = 0,
  duration = 1.2,
  easing = "wipeSmooth",
  softness = 12,
  speed = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = progressAt(frame, m.fps, delay, m.dur(duration, speed), easing);
  const edge = p * (100 + softness);
  const mask =
    p >= 1
      ? undefined
      : `linear-gradient(100deg, #000 ${edge - softness}%, transparent ${edge}%)`;
  return (
    <div
      style={{
        ...style,
        opacity: p > 0 ? 1 : 0,
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    >
      {children}
    </div>
  );
};
