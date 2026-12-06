/**
 * Halftone — retícula de pontos (meio-tom) como textura gráfica.
 * Os pontos crescem ao longo de um gradiente (linear ou radial), em SVG puro
 * (sem imagem externa), com deriva lenta opcional.
 *
 * Origem: identidades com grafismo em retícula (ex.: a árvore em meio-tom da
 * identidade UMADSAL); funciona como "fundo nunca liso" (MASTER_STYLE_GUIDE §5).
 */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useLayout } from "../../lib/layout";
import { useMotion } from "../MotionProvider";

export type HalftoneProps = {
  readonly color?: string;
  /** Espaçamento entre pontos em px de design. */
  readonly spacing?: number;
  /** Raio máximo relativo ao espaçamento (0–0.7). */
  readonly maxRadius?: number;
  /** "radial" cresce do centro para fora; "top"/"bottom" seguem a direção. */
  readonly gradient?: "radial" | "radial-in" | "top" | "bottom" | "flat";
  /** Centro do gradiente radial (0–1). */
  readonly center?: [number, number];
  readonly opacity?: number;
  /** Deriva em px de design por segundo. */
  readonly drift?: number;
  /** Ângulo da grade em graus. */
  readonly angle?: number;
  /** Revela de 0 a 1 ao longo do tempo: [início, duração] em segundos. */
  readonly reveal?: [number, number];
};

export const Halftone: React.FC<HalftoneProps> = ({
  color,
  spacing = 26,
  maxRadius = 0.55,
  gradient = "radial",
  center = [0.5, 0.5],
  opacity = 0.35,
  drift = 0,
  angle = 20,
  reveal,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const { width, height } = useLayout();
  const sp = m.px(spacing);
  const t = frame / m.fps;
  const r = reveal
    ? Math.min(1, Math.max(0, (t - reveal[0]) / Math.max(0.01, reveal[1])))
    : 1;
  const diag = Math.hypot(width, height);
  const cols = Math.ceil(diag / sp) + 2;
  const off = ((drift * t * m.px(1)) % sp + sp) % sp;
  const dots = useMemo(() => {
    const list: { x: number; y: number; k: number }[] = [];
    const a = (angle * Math.PI) / 180;
    const cx = width / 2;
    const cy = height / 2;
    for (let i = -cols / 2; i < cols / 2; i++) {
      for (let j = -cols / 2; j < cols / 2; j++) {
        const gx = i * sp;
        const gy = j * sp;
        const x = cx + gx * Math.cos(a) - gy * Math.sin(a);
        const y = cy + gx * Math.sin(a) + gy * Math.cos(a);
        if (x < -sp || y < -sp || x > width + sp || y > height + sp) continue;
        let k = 1;
        if (gradient === "radial" || gradient === "radial-in") {
          const d = Math.hypot(x - center[0] * width, y - center[1] * height) / (diag * 0.55);
          k = gradient === "radial" ? Math.min(1, d) : Math.max(0, 1 - d);
        } else if (gradient === "top") k = 1 - y / height;
        else if (gradient === "bottom") k = y / height;
        list.push({ x, y, k });
      }
    }
    return list;
  }, [angle, center, cols, diag, gradient, height, sp, width]);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <svg width={width} height={height}>
        <g transform={`translate(${off} ${off * 0.4})`} fill={color ?? m.palette.ink}>
          {dots.map((d, i) =>
            d.k * r > 0.04 ? (
              <circle key={i} cx={d.x} cy={d.y} r={sp * maxRadius * d.k * r} />
            ) : null,
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
