/**
 * Fagulhas: partículas quentes subindo devagar, algumas desfocadas (perto da
 * câmera). Determinístico (mesma semente = mesmo vídeo). Observado em vinheta
 * esportiva como textura contínua sobre o fundo.
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";
import { useLayout } from "../../lib/layout";

export type EmbersProps = {
  readonly count?: number;
  readonly color?: string;
  readonly seed?: string;
  /** Tamanho médio em px de design. */
  readonly size?: number;
  /** Multiplica a velocidade de subida. */
  readonly speed?: number;
  readonly opacity?: number;
};

export const Embers: React.FC<EmbersProps> = ({
  count = 36,
  color = "#FFB03A",
  seed = "fagulhas",
  size = 5,
  speed = 1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps, px } = useMotion();
  const { width, height } = useLayout();
  const t = frame / fps;
  return (
    <AbsoluteFill
      style={{ mixBlendMode: "screen", opacity, pointerEvents: "none" }}
    >
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${k}-${i}`);
        const life = 4 + r("vida") * 4;
        const age = ((t * speed + r("fase") * life) % life) / life;
        const near = r("perto") > 0.86;
        const s = px(size * (0.5 + r("tam")) * (near ? 2.4 : 1));
        const x = r("x") * width + Math.sin(age * 5 + r("onda") * 6) * px(36);
        const y = height * (1.05 - age * (0.55 + r("alt") * 0.6));
        const flicker = 0.7 + 0.3 * Math.sin(t * 9 + r("pisca") * 20);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s * 0.55,
              height: s * (1.4 + r("comp") * 1.6),
              borderRadius: s,
              rotate: `${-40 + r("ang") * 80}deg`,
              backgroundColor: color,
              boxShadow: `0 0 ${s * 1.6}px ${color}`,
              filter: near ? `blur(${px(5)}px)` : undefined,
              opacity: Math.sin(Math.PI * age) * flicker * (near ? 0.45 : 0.9),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
