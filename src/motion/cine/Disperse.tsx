/**
 * Disperse — desfaz qualquer conteúdo (texto, logotipo) em fragmentos de poeira levados pelo vento.
 *
 * Origem: assinatura do Vinho São Jorge — "O TEMPO PASSA." literalmente passa, enquanto a frase
 * seguinte permanece. Técnica: o conteúdo é replicado em células recortadas (clip-path); cada célula
 * parte na ordem do vento, deriva, sobe, gira e desfoca até sumir. Células pequenas leem como poeira.
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { resolveEasing, type EasingInput } from "../easing";
import { useMotion } from "../MotionProvider";

export type DisperseProps = {
  /** Início da dispersão, em segundos (relativo à sequência). */
  readonly at: number;
  /** Duração da viagem de cada fragmento. */
  readonly duration?: number;
  /** Tempo que o vento leva para atravessar o conteúdo (de um lado ao outro). */
  readonly sweep?: number;
  /** Grade de fragmentos: colunas × linhas. */
  readonly cols?: number;
  readonly rows?: number;
  /** Direção do vento: 1 = para a direita, -1 = para a esquerda. */
  readonly wind?: 1 | -1;
  /** Distância percorrida e subida, em px de design. */
  readonly distance?: number;
  readonly lift?: number;
  /** Espalhamento aleatório (0–1). */
  readonly spread?: number;
  readonly blur?: number;
  readonly easing?: EasingInput;
  readonly seed?: string;
  readonly children: React.ReactNode;
};

export const Disperse: React.FC<DisperseProps> = ({
  at,
  duration = 1.1,
  sweep = 0.7,
  cols = 40,
  rows = 6,
  wind = 1,
  distance = 260,
  lift = 90,
  spread = 0.6,
  blur = 10,
  easing = "exit",
  seed = "disperse",
  children,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const ease = resolveEasing(easing);
  const cells = useMemo(() => {
    const out: { c: number; r: number; k: number[] }[] = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        out.push({ c, r, k: [0, 1, 2, 3, 4].map((j) => random(`${seed}-${c}-${r}-${j}`)) });
    return out;
  }, [cols, rows, seed]);

  if (t < at) return <div style={{ position: "relative" }}>{children}</div>;

  return (
    <div style={{ position: "relative" }}>
      <div style={{ visibility: "hidden" }}>{children}</div>
      {cells.map(({ c, r, k }) => {
        const ordem = wind === 1 ? c / cols : 1 - c / cols;
        const t0 = at + ordem * sweep + k[0] * 0.15;
        const p = Math.max(0, Math.min(1, (t - t0) / duration));
        if (p >= 1) return null;
        const e = ease(p);
        const dx = wind * m.px(distance) * e * (1 - spread / 2 + spread * k[1]);
        const dy = -m.px(lift) * e * (0.4 + k[2]) + Math.sin(p * 6 + k[3] * 6) * m.px(6) * e;
        const rot = (k[4] - 0.5) * 70 * e;
        const op = 1 - Math.max(0, (p - 0.15) / 0.85);
        const L = (c / cols) * 100;
        const R = 100 - ((c + 1) / cols) * 100;
        const T = (r / rows) * 100;
        const B = 100 - ((r + 1) / rows) * 100;
        return (
          <div
            key={`${c}-${r}`}
            style={{
              position: "absolute",
              inset: 0,
              clipPath: `inset(${T}% ${R}% ${B}% ${L}%)`,
              translate: `${dx}px ${dy}px`,
              rotate: `${rot}deg`,
              transformOrigin: `${L + 50 / cols}% ${T + 50 / rows}%`,
              opacity: op,
              filter: e > 0.02 ? `blur(${m.px(blur) * e}px)` : undefined,
            }}
          >
            {children}
          </div>
        );
      })}
    </div>
  );
};
