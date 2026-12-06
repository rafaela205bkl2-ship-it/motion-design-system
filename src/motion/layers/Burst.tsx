/**
 * Burst — explosão de partículas a partir de um ponto (confete, pontos,
 * corações, qualquer JSX), com gravidade, arrasto e rotação.
 * Determinística (semente), então renderiza igual em qualquer máquina.
 *
 * Origem: acento de celebração/impacto das produções vibrantes
 * ("notificações saltando", "confete" em momentos de comemoração).
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { useLayout } from "../../lib/layout";
import { useMotion } from "../MotionProvider";

export type BurstProps = {
  /** Instante da explosão (s). */
  readonly at: number;
  readonly count?: number;
  /** Origem (0–1 da tela). */
  readonly origin?: [number, number];
  /** Velocidade inicial em px de design por segundo. */
  readonly power?: number;
  /** Ângulo central (graus, 0 = direita, -90 = para cima) e abertura. */
  readonly direction?: number;
  readonly spread?: number;
  /** Gravidade em px de design / s². */
  readonly gravity?: number;
  /** Vida de cada partícula (s). */
  readonly life?: number;
  readonly colors?: string[];
  /** Tamanho em px de design (base). */
  readonly size?: number;
  readonly shape?: "confetti" | "dot" | "ring";
  /** Partículas personalizadas: recebe índice e devolve JSX. */
  readonly render?: (i: number) => React.ReactNode;
  readonly seed?: string;
};

export const Burst: React.FC<BurstProps> = ({
  at,
  count = 40,
  origin = [0.5, 0.5],
  power = 1600,
  direction = -90,
  spread = 360,
  gravity = 2200,
  life = 1.6,
  colors,
  size = 22,
  shape = "confetti",
  render,
  seed = "burst",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const { width, height } = useLayout();
  const t = frame / m.fps - at;
  if (t < 0 || t > life + 0.1) return null;
  const pal = colors ?? m.palette.spectrum;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const r1 = random(`${seed}-a-${i}`);
        const r2 = random(`${seed}-v-${i}`);
        const r3 = random(`${seed}-s-${i}`);
        const r4 = random(`${seed}-r-${i}`);
        const ang = ((direction + (r1 - 0.5) * spread) * Math.PI) / 180;
        const v = m.px(power) * (0.35 + 0.65 * r2);
        const drag = 1.6;
        const k = (1 - Math.exp(-drag * t)) / drag;
        const x = origin[0] * width + Math.cos(ang) * v * k;
        const y = origin[1] * height + Math.sin(ang) * v * k + 0.5 * m.px(gravity) * t * t * 0.6;
        const s = m.px(size) * (0.6 + 0.8 * r3);
        const fade = Math.min(1, (life - t) / 0.35);
        const rot = (r4 - 0.5) * 1440 * t;
        const flip = Math.abs(Math.cos(t * (6 + r4 * 8)));
        const color = pal[i % pal.length];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              translate: "-50% -50%",
              rotate: `${rot}deg`,
              opacity: Math.max(0, fade),
            }}
          >
            {render ? (
              render(i)
            ) : (
              <div
                style={{
                  width: s,
                  height: shape === "confetti" ? s * 0.5 : s,
                  scale: shape === "confetti" ? `1 ${flip}` : undefined,
                  borderRadius: shape === "confetti" ? m.px(3) : "50%",
                  background: shape === "ring" ? "transparent" : color,
                  border: shape === "ring" ? `${s * 0.18}px solid ${color}` : undefined,
                }}
              />
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
