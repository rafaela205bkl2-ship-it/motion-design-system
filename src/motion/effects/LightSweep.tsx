/**
 * Varredura de luz: uma cortina luminosa cruza a tela, estoura no pico e
 * revela o que está por baixo já transformado. Observado em vinheta esportiva
 * (troca de bloco com lavagem de luz de ~0,7 s, clarão no meio).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { mixHex } from "../themes";
import { progressAt, useMotion } from "../MotionProvider";

export type LightSweepProps = {
  /** Instante do pico, em segundos (alinhe à batida). */
  readonly at: number;
  /** Tempo antes e depois do pico, em segundos. */
  readonly attack?: number;
  readonly release?: number;
  readonly color?: string;
  /** Inclinação da cortina, em graus. */
  readonly angle?: number;
  /** Opacidade máxima (0–1). */
  readonly strength?: number;
};

export const LightSweep: React.FC<LightSweepProps> = ({
  at,
  attack = 0.22,
  release = 0.6,
  color = "#F2E53A",
  angle = 24,
  strength = 0.9,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useMotion();
  const t = frame / fps;
  if (t < at - attack || t > at + release) return null;
  const up = progressAt(frame, fps, at - attack, attack, "wipe");
  const down = progressAt(frame, fps, at, release, "enter");
  const pos = -40 + up * 90 + down * 110;
  const hot = mixHex(color, "#FFFFFF", 0.75);
  const level = up * (1 - down) * strength;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          opacity: level,
          background: `linear-gradient(${90 + angle}deg, transparent ${pos - 60}%, ${color}66 ${pos - 28}%, ${hot} ${pos}%, ${color}88 ${pos + 16}%, transparent ${pos + 50}%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: level * level * 0.6,
          background: `radial-gradient(circle at 50% 50%, ${hot}, ${color}99 45%, transparent 85%)`,
        }}
      />
    </AbsoluteFill>
  );
};
