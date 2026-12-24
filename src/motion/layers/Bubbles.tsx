/** Bolhas de gás subindo — camada de fundo para líquidos (cerveja, refrigerante, água). Determinística. */
import React from "react";
import {
  AbsoluteFill,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useMotion } from "../MotionProvider";

export type BubblesProps = {
  readonly count?: number;
  /** Diâmetro mínimo e máximo, em px de design. */
  readonly size?: [number, number];
  /** Velocidade média de subida, em px de design por segundo. */
  readonly speed?: number;
  readonly color?: string;
  readonly opacity?: number;
  readonly seed?: string;
};

export const Bubbles: React.FC<BubblesProps> = ({
  count = 46,
  size = [6, 30],
  speed = 260,
  color = "#FFFFFF",
  opacity = 0.55,
  seed = "bolhas",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const m = useMotion();
  const t = frame / m.fps;
  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${k}-${i}`);
        // distribuição enviesada: muitas pequenas, poucas grandes
        const d = m.px(size[0] + (size[1] - size[0]) * r("s") ** 3);
        const v = m.px(speed) * (0.55 + 0.9 * r("v")) * m.speed;
        const span = height + d * 2;
        const y = height + d - ((r("y") * span + t * v) % span);
        const x =
          r("x") * width + Math.sin(t * (1.5 + r("w") * 2) + i) * m.px(9);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y - d,
              width: d,
              height: d,
              borderRadius: "50%",
              border: `${Math.max(1, d * 0.07)}px solid ${color}`,
              background: `radial-gradient(circle at 32% 28%, ${color} 0%, transparent 34%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
