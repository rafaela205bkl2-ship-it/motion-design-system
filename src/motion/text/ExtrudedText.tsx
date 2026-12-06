/**
 * ExtrudedText — tipografia com volume (bloco 3D) para títulos de impacto.
 *
 * A lateral é feita com sombras de texto empilhadas (barato de renderizar),
 * mais uma sombra longa e suave no chão. A espessura e o ângulo são animáveis,
 * então a palavra pode "crescer em profundidade" ao chegar.
 *
 * Origem: pedido de "textos com profundidade 3D" e "letras gigantes" das
 * produções publicitárias; complementa TextReveal (que é plano).
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";
import { AccentedText, type AccentConfig } from "./SyntheticAccents";

export type ExtrudedTextProps = {
  readonly text: string;
  /** Tamanho em px de design. */
  readonly size?: number;
  readonly color?: string;
  /** Cor da lateral (padrão: tinta do tema). */
  readonly sideColor?: string;
  /** Espessura em px de design. */
  readonly depth?: number;
  /** Direção da extrusão em graus (90 = para baixo, 135 = baixo-direita). */
  readonly angle?: number;
  /** Família: "display" | "body" | nome de fonte. */
  readonly font?: string;
  readonly weight?: number;
  readonly tracking?: string;
  readonly lineHeight?: number;
  /** Contorno da face (px de design) e cor. */
  readonly stroke?: number;
  readonly strokeColor?: string;
  /** Sombra suave projetada (0–1). */
  readonly shadow?: number;
  /** A espessura cresce de 0 até `depth` a partir de `delay`. */
  readonly delay?: number;
  readonly duration?: number;
  readonly easing?: EasingInput;
  readonly align?: "left" | "center" | "right";
  readonly uppercase?: boolean;
  readonly style?: React.CSSProperties;
  /** Acentos sintéticos para fontes sem diacríticos; recebem a mesma extrusão. */
  readonly accents?: AccentConfig;
};

export const ExtrudedText: React.FC<ExtrudedTextProps> = ({
  text,
  size = 200,
  color,
  sideColor,
  depth = 18,
  angle = 120,
  font = "display",
  weight,
  tracking,
  lineHeight = 0.95,
  stroke = 0,
  strokeColor,
  shadow = 0.35,
  delay,
  duration = 0.5,
  easing = "enterStrong",
  align = "center",
  uppercase = false,
  style,
  accents,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const grow =
    delay === undefined
      ? 1
      : progressAt(frame, m.fps, delay, m.dur(duration), easing);
  const d = m.px(depth) * grow;
  const steps = Math.max(1, Math.round(d / Math.max(1, m.px(1.5))));
  const ax = Math.cos((angle * Math.PI) / 180);
  const ay = Math.sin((angle * Math.PI) / 180);
  const side = sideColor ?? m.palette.ink;
  const shadows: string[] = [];
  for (let i = 1; i <= steps; i++) {
    const k = (i / steps) * d;
    shadows.push(`${(ax * k).toFixed(2)}px ${(ay * k).toFixed(2)}px 0 ${side}`);
  }
  if (shadow > 0) {
    shadows.push(
      `${(ax * d * 1.6).toFixed(1)}px ${(ay * d * 1.6 + m.px(10)).toFixed(1)}px ${m.px(30)}px rgba(0,0,0,${0.5 * shadow})`,
    );
  }
  const family =
    font === "display"
      ? m.theme.fonts.display
      : font === "body"
        ? m.theme.fonts.body
        : font;

  return (
    <div
      style={{
        fontFamily: family,
        fontWeight: weight ?? m.theme.weights.display,
        fontSize: m.px(size),
        lineHeight,
        letterSpacing: tracking ?? m.theme.displayTracking,
        color: color ?? m.palette.surface,
        textShadow: shadows.join(","),
        WebkitTextStroke:
          stroke > 0 ? `${m.px(stroke)}px ${strokeColor ?? side}` : undefined,
        paintOrder: "stroke fill",
        textAlign: align,
        textTransform: uppercase ? "uppercase" : undefined,
        whiteSpace: "pre",
        ...style,
      }}
    >
      {accents ? (
        <AccentedText
          text={text}
          accents={{
            ...accents,
            // a extrusão do sinal acompanha a das letras (poucas camadas bastam)
            filter:
              accents.filter ??
              (d > 0.5
                ? [1, 2, 3, 4]
                    .map(() => `drop-shadow(${(ax * d * 0.25).toFixed(1)}px ${(ay * d * 0.25).toFixed(1)}px 0 ${side})`)
                    .join(" ")
                : undefined),
          }}
        />
      ) : (
        text
      )}
    </div>
  );
};
