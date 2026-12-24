/**
 * Número em rolos (hodômetro): cada dígito gira e trava da esquerda para a direita.
 * Observado em ref-001 (23,0–25,3 s) e ref-004 (3,4–4,4 s). Caracteres que não
 * são dígitos (parênteses, hífen, espaço) ficam parados.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";

export type RollingNumberProps = {
  readonly value: string;
  readonly delay?: number;
  readonly duration?: number;
  /** Atraso entre dígitos, em segundos. */
  readonly stagger?: number;
  /** Voltas completas antes de travar. */
  readonly turns?: number;
  readonly easing?: EasingInput;
  readonly size?: number;
  readonly color?: string;
  readonly font?: string;
  readonly weight?: number;
};

export const RollingNumber: React.FC<RollingNumberProps> = ({
  value,
  delay = 0,
  duration = 0.7,
  stagger = 0.035,
  turns = 1,
  easing = "enterStrong",
  size = 90,
  color,
  font,
  weight,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const h = m.px(size) * 1.15;
  const chars = [...value];
  return (
    <div
      style={{
        display: "flex",
        fontFamily: font ?? m.theme.fonts.body,
        fontWeight: weight ?? m.theme.weights.display,
        fontSize: m.px(size),
        lineHeight: `${h}px`,
        height: h,
        color: color ?? m.palette.ink,
        whiteSpace: "pre",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {chars.map((ch, i) => {
        const p = progressAt(
          frame,
          m.fps,
          delay + i * stagger,
          duration,
          easing,
        );
        const show = progressAt(frame, m.fps, delay + i * stagger, 0.12);
        if (!/\d/.test(ch))
          return (
            <span key={i} style={{ opacity: show }}>
              {ch}
            </span>
          );
        const total = turns * 10 + Number(ch);
        const y = p * total;
        return (
          <span
            key={i}
            style={{
              position: "relative",
              display: "inline-block",
              overflow: "hidden",
              height: h,
              opacity: show,
            }}
          >
            <span style={{ visibility: "hidden" }}>{ch}</span>
            <span
              style={{
                position: "absolute",
                inset: 0,
                translate: `0 ${-y * h}px`,
              }}
            >
              {Array.from({ length: total + 1 }, (_, k) => (
                <span
                  key={k}
                  style={{ display: "block", height: h, textAlign: "center" }}
                >
                  {k % 10}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
};
