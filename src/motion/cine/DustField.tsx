/**
 * DustField — partículas em suspensão (poeira num feixe, brasas subindo), determinísticas por semente.
 *
 * Origem: Atos 1–2 e assinatura do Vinho São Jorge ("a poeira é o tempo"). Complementa o 3D com
 * camadas de profundidade baratas: tamanhos e desfoques variados dão a sensação de bokeh.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { useMotion } from "../MotionProvider";

export type DustFieldProps = {
  readonly count?: number;
  readonly seed?: string;
  /** Cor das partículas. */
  readonly color?: string;
  /** Diâmetro mínimo e máximo, em px de design. */
  readonly size?: [number, number];
  /** Velocidade média em px de design por segundo e direção em graus (0 = direita, -90 = para cima). */
  readonly drift?: number;
  readonly angle?: number;
  /** Oscilação lateral, em px de design. */
  readonly sway?: number;
  /** Opacidade máxima. */
  readonly opacity?: number;
  /** Desfoque máximo (profundidade), em px de design. */
  readonly blur?: number;
  /** Cintilação (0–1): brasas pulsam, poeira quase não. */
  readonly flicker?: number;
  /** Brilho: soma luz (brasas) em vez de cobrir. */
  readonly glow?: boolean;
  /** Região em fração da tela [x0, y0, x1, y1]. */
  readonly area?: [number, number, number, number];
  /** Entrada e saída suaves, em segundos (relativas à sequência). */
  readonly fadeIn?: number;
  readonly fadeOutAt?: number;
  readonly fadeOut?: number;
};

export const DustField: React.FC<DustFieldProps> = ({
  count = 60,
  seed = "poeira",
  color = "#F2E6D0",
  size = [2, 7],
  drift = 14,
  angle = -80,
  sway = 18,
  opacity = 0.55,
  blur = 6,
  flicker = 0.15,
  glow = false,
  area = [0, 0, 1, 1],
  fadeIn = 0.6,
  fadeOutAt,
  fadeOut = 0.6,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const { width, height } = useVideoConfig();
  const t = frame / m.fps;
  const parts = useMemo(
    () =>
      new Array(count).fill(0).map((_, i) => ({
        x: random(`${seed}-x-${i}`),
        y: random(`${seed}-y-${i}`),
        s: random(`${seed}-s-${i}`),
        v: 0.5 + random(`${seed}-v-${i}`),
        ph: random(`${seed}-p-${i}`) * Math.PI * 2,
        d: random(`${seed}-d-${i}`),
      })),
    [count, seed],
  );
  const env =
    Math.min(1, fadeIn > 0 ? t / fadeIn : 1) *
    (fadeOutAt !== undefined ? Math.max(0, Math.min(1, 1 - (t - fadeOutAt) / Math.max(fadeOut, 0.001))) : 1);
  const [x0, y0, x1, y1] = area;
  const Wa = width * (x1 - x0);
  const Ha = height * (y1 - y0);
  const a = (angle * Math.PI) / 180;
  const wrap = (v: number, L: number) => ((v % L) + L) % L;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: glow ? "screen" : "normal", opacity: env }}>
      {parts.map((p, i) => {
        const dist = m.px(drift) * p.v * t;
        const sw = Math.sin(t * (0.6 + p.v) + p.ph) * m.px(sway);
        const X = width * x0 + wrap(p.x * Wa + Math.cos(a) * dist - Math.sin(a) * sw, Wa);
        const Y = height * y0 + wrap(p.y * Ha + Math.sin(a) * dist + Math.cos(a) * sw, Ha);
        const d = m.px(size[0] + (size[1] - size[0]) * p.s);
        const fl = 1 - flicker + flicker * (0.5 + 0.5 * Math.sin(t * (4 + p.v * 5) + p.ph * 3));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: X,
              top: Y,
              width: d,
              height: d,
              borderRadius: "50%",
              background: color,
              opacity: opacity * fl * (0.35 + 0.65 * p.s),
              filter: `blur(${m.px(blur) * p.d}px)`,
              boxShadow: glow ? `0 0 ${d * 2}px ${color}` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
