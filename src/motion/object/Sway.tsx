/**
 * Balanço lento de um lado para o outro, em torno de um pivô. Move o objeto
 * inteiro (rígido, sem deformar): seguro para retratos recortados.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { progressAt, useMotion } from "../MotionProvider";

export type SwayProps = {
  readonly children: React.ReactNode;
  /** Inclinação máxima para cada lado, em graus. */
  readonly angle?: number;
  /** Deslocamento lateral máximo, em px de design. */
  readonly shift?: number;
  /** Duração de uma ida e volta, em segundos. */
  readonly period?: number;
  /** Ponto fixo (transform-origin). Padrão: base do objeto. */
  readonly pivot?: string;
  readonly delay?: number;
  /** Tempo até atingir a amplitude total, em segundos. */
  readonly easeIn?: number;
  readonly intensity?: number;
  readonly speed?: number;
  readonly style?: React.CSSProperties;
};

export const Sway: React.FC<SwayProps> = ({
  children,
  angle = 1.4,
  shift = 8,
  period = 5,
  pivot = "50% 100%",
  delay = 0,
  easeIn = 1.2,
  intensity = 1,
  speed = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = Math.max(0, frame / m.fps - delay) * speed;
  const amp = progressAt(frame, m.fps, delay, easeIn, "camera") * intensity;
  const s = Math.sin((t / period) * Math.PI * 2) * amp;
  return (
    <div
      style={{
        ...style,
        transformOrigin: pivot,
        translate: `${m.px(shift) * s}px 0px`,
        rotate: `${angle * s}deg`,
        willChange: "translate, rotate",
      }}
    >
      {children}
    </div>
  );
};
