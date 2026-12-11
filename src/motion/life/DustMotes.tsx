/**
 * DustMotes — partículas de poeira flutuando na luz.
 *
 * O quê: pontos pequenos e desfocados que sobem e derivam devagar, com
 * brilho pulsando; posições por semente (determinístico). Por quê: poeira
 * no feixe de luz dá profundidade e tempo a uma imagem parada. Criado para
 * santa-ceia-calice.
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type DustMotesProps = {
  readonly count?: number;
  /** Área em fração do quadro: [x0, y0, x1, y1]. */
  readonly area?: [number, number, number, number];
  /** Tamanho máximo, em px de design. */
  readonly size?: number;
  /** Subida, em px de design por segundo. */
  readonly rise?: number;
  readonly color?: string;
  readonly opacity?: number;
  readonly speed?: number;
  readonly seed?: string;
};

export const DustMotes: React.FC<DustMotesProps> = ({
  count = 40,
  area = [0, 0, 1, 1],
  size = 5,
  rise = 14,
  color = "#FFE2B0",
  opacity = 0.6,
  speed = 1,
  seed = "poeira",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = (frame / m.fps) * speed * m.speed;
  const [x0, y0, x1, y1] = area;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const s = m.px(size * (0.3 + 0.7 * r("s")));
        const h = y1 - y0;
        // sobe e reaparece embaixo (dentro da área)
        const dy = (m.px(rise) * (0.5 + r("v")) * t) / m.px(1080);
        const y = y0 + ((((r("y") * h - dy) % h) + h) % h);
        const x =
          x0 +
          r("x") * (x1 - x0) +
          0.01 * Math.sin(t * (0.4 + r("w")) + r("p") * 6.28);
        const tw = 0.5 + 0.5 * Math.sin(t * (1 + 2 * r("t")) + r("q") * 6.28);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              width: s,
              height: s,
              borderRadius: "50%",
              background: color,
              filter: `blur(${s * 0.35}px)`,
              opacity: opacity * (0.3 + 0.7 * tw) * (0.4 + 0.6 * r("o")),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
