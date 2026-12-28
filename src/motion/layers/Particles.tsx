/**
 * Partículas ambientais determinísticas (mesmo quadro = mesma imagem):
 *
 * - fireflies: vaga-lumes que vagueiam e pulsam
 * - petals:    pétalas que caem girando
 * - sparkles:  brilhos dourados que descem e cintilam
 * - dust:      poeira de luz subindo devagar
 * - stars:     estrelas paradas que piscam
 *
 * Criado para dar vida a cenas ilustradas sem depender de vídeo.
 */
import React from "react";
import {
  AbsoluteFill,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useMotion } from "../MotionProvider";

export type ParticleKind =
  | "fireflies"
  | "petals"
  | "sparkles"
  | "dust"
  | "stars";

export type ParticlesProps = {
  readonly kind: ParticleKind;
  readonly count?: number;
  /** Multiplica o tamanho das partículas. */
  readonly size?: number;
  readonly colors?: readonly string[];
  readonly opacity?: number;
  /** Região em frações da tela: [x0, y0, x1, y1]. */
  readonly area?: readonly [number, number, number, number];
  readonly seed?: string;
  readonly delay?: number;
  readonly speed?: number;
};

const COLORS: Record<ParticleKind, readonly string[]> = {
  fireflies: ["#F4FF8A", "#FFE98A"],
  petals: ["#FFC2D6", "#FFFFFF", "#FFD98F", "#E9B8FF"],
  sparkles: ["#FFE9A8", "#FFD36B", "#FFFFFF"],
  dust: ["#FFF6D8", "#FFE9B0"],
  stars: ["#FFFFFF", "#CFE3FF"],
};

/** Diâmetro base, em px de design. */
const BASE: Record<ParticleKind, number> = {
  fireflies: 34,
  petals: 22,
  sparkles: 30,
  dust: 14,
  stars: 26,
};

const TAU = Math.PI * 2;
const STAR =
  "polygon(50% 0%, 55% 45%, 100% 50%, 55% 55%, 50% 100%, 45% 55%, 0% 50%, 45% 45%)";

const wrap = (v: number) => ((v % 1) + 1) % 1;

export const Particles: React.FC<ParticlesProps> = ({
  kind,
  count = 24,
  size = 1,
  colors = COLORS[kind],
  opacity = 1,
  area = [0, 0, 1, 1],
  seed = "p",
  delay = 0,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const m = useMotion();
  const t = Math.max(0, frame / m.fps - delay) * m.speed * speed;
  const [x0, y0, x1, y1] = area;

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}-${kind}-${i}-${k}`);
        const d = m.px(BASE[kind] * size * (0.55 + 0.9 * r("s")));
        const ph = r("p") * TAU;
        let x = r("x");
        let y = r("y");
        let alpha = 1;
        let rotate = 0;
        let flip = 1;
        if (kind === "fireflies") {
          x += 0.035 * Math.sin(t * (0.5 + r("a")) + ph);
          y += 0.045 * Math.sin(t * (0.4 + r("b")) + ph * 2);
          alpha = 0.25 + 0.75 * Math.sin(t * (1.1 + r("c")) + ph) ** 2;
        } else if (kind === "petals") {
          y = wrap(y + t * (0.06 + 0.05 * r("v"))) * 1.15 - 0.08;
          x = wrap(x + t * 0.03 + 0.03 * Math.sin(t * 1.4 + ph));
          rotate = t * (40 + 70 * r("w")) + ph * 57;
          flip = 0.35 + 0.65 * Math.abs(Math.sin(t * (1 + r("f")) + ph));
          alpha = 0.92;
        } else if (kind === "sparkles") {
          y = wrap(y + t * (0.035 + 0.04 * r("v")));
          x += 0.015 * Math.sin(t + ph);
          alpha =
            Math.sin(Math.PI * y) *
            (0.3 + 0.7 * Math.sin(t * (1.8 + r("c")) + ph) ** 2);
        } else if (kind === "dust") {
          y = wrap(y - t * (0.012 + 0.02 * r("v")));
          x += 0.02 * Math.sin(t * 0.5 + ph);
          alpha = Math.sin(Math.PI * y) * (0.35 + 0.4 * r("o"));
        } else {
          alpha = 0.15 + 0.85 * Math.sin(t * (0.7 + 0.9 * r("c")) + ph) ** 4;
        }
        const c = colors[i % colors.length];
        const pointed = kind === "stars" || kind === "sparkles";
        const petal = kind === "petals";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (x0 + (x1 - x0) * x) * width - d / 2,
              top: (y0 + (y1 - y0) * y) * height - d / 2,
              width: d,
              height: petal ? d * 0.7 : d,
              opacity: alpha,
              rotate: `${rotate}deg`,
              scale: `1 ${flip}`,
              borderRadius: petal ? "80% 10% 80% 10%" : "50%",
              background: petal
                ? `linear-gradient(135deg, ${c}, #FFFFFF)`
                : `radial-gradient(circle, ${c} 0%, ${c}99 14%, ${c}33 38%, transparent 70%)`,
            }}
          >
            {pointed ? (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "#FFFFFF",
                  clipPath: STAR,
                }}
              />
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
