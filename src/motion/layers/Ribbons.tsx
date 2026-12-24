/**
 * Fitas de tecido que disparam de um ponto e serpenteiam até sair da tela,
 * com texto impresso e sombra nas dobras.
 */
import React, { useId } from "react";
import {
  AbsoluteFill,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useMotion } from "../MotionProvider";

export type RibbonsProps = {
  /** Instante do disparo, em segundos. */
  readonly at?: number;
  /** Origem em fração da tela. */
  readonly origin?: readonly [number, number];
  readonly colors: readonly string[];
  /** Texto impresso, repetido ao longo da fita. */
  readonly text?: string;
  readonly textColor?: string;
  readonly font?: string;
  readonly count?: number;
  /** Largura da fita em px de design. */
  readonly width?: number;
  /** Comprimento em px de design. */
  readonly length?: number;
  /** Velocidade inicial em px de design por segundo. */
  readonly speed?: number;
  readonly seed?: string;
};

export const Ribbons: React.FC<RibbonsProps> = ({
  at = 0,
  origin = [0.5, 0.5],
  colors,
  text,
  textColor = "#FFF7E6",
  font,
  count = 9,
  width = 62,
  length = 1500,
  speed = 3000,
  seed = "fitas",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const { width: W, height: H } = useVideoConfig();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const t = frame / m.fps - at;
  if (t <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        {Array.from({ length: count }, (_, i) => {
          const r = (k: string) => random(`${seed}-${k}-${i}`);
          const ang = ((i + 0.6 * (r("a") - 0.5)) / count) * Math.PI * 2 + 0.3;
          const v = speed * (0.75 + 0.5 * r("v"));
          // dispara rápido e perde força, sem parar
          const cabeca = v * (0.42 * (1 - Math.exp(-t / 0.2)) + 0.62 * t);
          const L = length * (0.7 + 0.6 * r("l"));
          const cauda = Math.max(0, cabeca - L);
          const w = m.px(width * (0.75 + 0.5 * r("w")));
          const amp = 60 + 90 * r("m");
          const fase = r("f") * 6.28;
          const dx = Math.cos(ang);
          const dy = Math.sin(ang);
          const onda = (s: number) =>
            Math.sin(s / 210 - t * 9 + fase) * amp * Math.min(1, s / 420) +
            Math.sin(s / 95 - t * 6) * 14 * Math.min(1, s / 420);
          const n = 34;
          const P = Array.from({ length: n + 1 }, (__, k) => {
            const s = cauda + ((cabeca - cauda) * k) / n;
            const o = onda(s);
            return [
              origin[0] * W + m.px(dx * s - dy * o),
              origin[1] * H + m.px(dy * s + dx * o),
            ] as const;
          });
          // impede texto de cabeça para baixo
          const Q = dx < 0 ? [...P].reverse() : P;
          const d = `M${Q.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L")}`;
          const pid = `${id}-${i}`;
          return (
            <g key={i} fill="none" strokeLinejoin="round">
              <path
                d={d}
                stroke="rgba(40,10,0,.28)"
                strokeWidth={w}
                transform={`translate(${m.px(10)} ${m.px(18)})`}
              />
              <path
                id={pid}
                d={d}
                stroke={colors[i % colors.length]}
                strokeWidth={w}
              />
              {text ? (
                <text
                  fontFamily={font ?? m.theme.fonts.display}
                  fontSize={w * 0.62}
                  letterSpacing={w * 0.05}
                  fill={textColor}
                  dy={w * 0.24}
                >
                  <textPath href={`#${pid}`}>
                    {`${text}  •  `.repeat(6)}
                  </textPath>
                </text>
              ) : null}
              {Q.slice(1).map((q, k) => {
                const a = Q[k];
                // a dobra escurece onde a onda desce
                const giro = Math.sin(
                  ((k + 0.5) / n) * (L / 210) + fase - t * 9,
                );
                return (
                  <path
                    key={k}
                    d={`M${a[0]} ${a[1]}L${q[0]} ${q[1]}`}
                    stroke={giro > 0 ? "#200800" : "#FFFFFF"}
                    strokeOpacity={giro > 0 ? 0.34 * giro : -0.16 * giro}
                    strokeWidth={w}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
