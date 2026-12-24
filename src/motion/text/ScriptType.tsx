/**
 * Palavra manuscrita que se escreve da esquerda para a direita, com pena grossa
 * e sombra dura. Pensada para cruzar por cima de um título condensado.
 * Observado no print de tipografia da dona do projeto (manuscrita de pincel) e
 * em ref-005 (letreiro com corpo).
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { overshootProgress } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";

export type ScriptTypeProps = {
  readonly text: string;
  /** Tamanho em px de design. */
  readonly size?: number;
  readonly font?: string;
  readonly color?: string;
  /** Engrossa o traço, em fração do corpo (0.03 = um peso acima). */
  readonly thicken?: number;
  /** Sombra dura em px de design. */
  readonly shadow?: number;
  readonly shadowColor?: string;
  readonly rotate?: number;
  readonly delay?: number;
  readonly duration?: number;
  readonly style?: React.CSSProperties;
};

export const ScriptType: React.FC<ScriptTypeProps> = ({
  text,
  size = 200,
  font,
  color,
  thicken = 0.03,
  shadow = 8,
  shadowColor,
  rotate = -6,
  delay = 0,
  duration = 0.4,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = progressAt(frame, m.fps, delay, duration, "wipeSmooth");
  const salto = overshootProgress({
    frame: Math.max(0, frame - delay * m.fps),
    fps: m.fps,
    durationInFrames: duration * m.fps,
    amount: 0.05,
  });
  if (p <= 0) return null;
  const s = m.px(size);
  const d = m.px(shadow);
  const borda = -25 + 150 * p;
  const mascara = `linear-gradient(100deg, #000 ${borda - 14}%, transparent ${borda}%)`;
  const traco: React.CSSProperties = {
    WebkitTextStroke: `${s * thicken}px`,
    padding: `${s * 0.22}px ${s * 0.3}px ${s * 0.28}px`,
  };
  return (
    <div
      style={{
        position: "relative",
        fontFamily: font ?? m.theme.fonts.body,
        fontSize: s,
        lineHeight: 1,
        whiteSpace: "pre",
        margin: `${-s * 0.22}px ${-s * 0.3}px ${-s * 0.28}px`,
        rotate: `${rotate}deg`,
        scale: String(0.86 + 0.14 * salto),
        maskImage: p < 1 ? mascara : undefined,
        WebkitMaskImage: p < 1 ? mascara : undefined,
        ...style,
      }}
    >
      {d > 0
        ? [1, 0.75, 0.5, 0.25].map((k) => (
            <div
              key={k}
              aria-hidden
              style={{
                ...traco,
                position: "absolute",
                inset: 0,
                translate: `${d * k * 0.8}px ${d * k}px`,
                color: shadowColor ?? m.palette.ink,
                WebkitTextStrokeColor: shadowColor ?? m.palette.ink,
              }}
            >
              {text}
            </div>
          ))
        : null}
      <div
        style={{
          ...traco,
          position: "relative",
          color: color ?? m.palette.surface,
          WebkitTextStrokeColor: color ?? m.palette.surface,
        }}
      >
        {text}
      </div>
    </div>
  );
};
