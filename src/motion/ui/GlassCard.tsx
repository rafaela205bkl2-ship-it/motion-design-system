/**
 * GlassCard — card de vidro em 3D que entra girando em perspectiva.
 *
 * Observado na referência "motion de interface" (ceia-do-senhor-motion,
 * ref. Spotify, 0–3 s): cards arredondados, gradiente escuro com brilho,
 * entram com rotação em X e profundidade, assentam com sobra pequena.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion, type TimeValue } from "../MotionProvider";

export type GlassCardProps = {
  readonly children?: React.ReactNode;
  /** Tamanho em px de design. */
  readonly width: number;
  readonly height: number;
  /** Posição do centro, em fração do quadro. */
  readonly x?: number;
  readonly y?: number;
  readonly radius?: number;
  /** Inclinação de repouso, em graus. */
  readonly tiltX?: number;
  readonly tiltY?: number;
  /** Entrada. */
  readonly delay?: number;
  readonly duration?: TimeValue;
  readonly easing?: EasingInput;
  /** Rotação inicial em X (graus) e profundidade inicial (px de design). */
  readonly fromRotate?: number;
  readonly fromZ?: number;
  /** Saída (s); omitido = não sai. */
  readonly exitAt?: number;
  /** Flutuação contínua (graus). */
  readonly float?: number;
  readonly top?: string;
  readonly bottom?: string;
  readonly border?: string;
  readonly glow?: string;
  readonly perspective?: number;
  readonly speed?: number;
  readonly style?: React.CSSProperties;
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  width,
  height,
  x = 0.5,
  y = 0.5,
  radius = 28,
  tiltX = 0,
  tiltY = 0,
  delay = 0,
  duration = "enter",
  easing = "enterStrong",
  fromRotate = 70,
  fromZ = -600,
  exitAt,
  float = 2,
  top = "#2B2117",
  bottom = "#120D09",
  border = "#E8B04B55",
  glow = "#E8B04B33",
  perspective = 1600,
  speed = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const p = progressAt(frame, m.fps, delay, m.dur(duration, speed), easing);
  const q =
    exitAt === undefined
      ? 0
      : progressAt(frame, m.fps, exitAt, m.dur("base", speed), "exit");
  if (p <= 0 || q >= 1) return null;
  const fl = float * Math.sin((t - delay) * 1.3);
  const rx = tiltX + fromRotate * (1 - p) + fl * 0.6 - 40 * q;
  const ry = tiltY + fl;
  const z = m.px(fromZ) * (1 - p) - m.px(400) * q;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: m.px(width),
        height: m.px(height),
        marginLeft: -m.px(width) / 2,
        marginTop: -m.px(height) / 2,
        perspective: m.px(perspective),
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: m.px(radius),
          overflow: "hidden",
          background: `linear-gradient(160deg, ${top} 0%, ${bottom} 100%)`,
          border: `${m.px(1.5)}px solid ${border}`,
          boxShadow: `0 ${m.px(30)}px ${m.px(80)}px #000000AA, 0 0 ${m.px(60)}px ${glow}, inset 0 ${m.px(1)}px 0 #FFFFFF22`,
          transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg)`,
          opacity: Math.min(1, p * 1.6) * (1 - q),
          position: "relative",
          ...style,
        }}
      >
        {children}
        {/* reflexo diagonal */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(115deg, #FFFFFF14 0%, #FFFFFF00 35%, #FFFFFF00 65%, #FFFFFF0A 100%)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};
