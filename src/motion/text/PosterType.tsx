/**
 * Título de pôster: linhas de tamanhos diferentes empilhadas em bloco, com
 * extrusão dura (letreiro), entrando por máscara, chicote ou batida.
 * Observado em ref-005 (14,8–15,5 s: letreiro extrudado letra a letra) e em
 * ref-003 (1,8 s: linha pequena sobre palavra grande, entrelinha fechada).
 */
import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { overshootProgress } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";

export type PosterLine = {
  text: string;
  /** Tamanho em px de design. */
  size: number;
  color?: string;
  /** Atraso extra desta linha, em segundos. */
  at?: number;
};

export type PosterTypeProps = {
  readonly lines: PosterLine[];
  /** mask: sobe letra a letra de trás de uma máscara; whip: chicote com borrão direcional; slam: bate na tela. */
  readonly enter?: "mask" | "whip" | "slam";
  readonly delay?: number;
  readonly duration?: number;
  /** Intervalo entre letras (mask), em segundos. */
  readonly stagger?: number;
  /** Direção do chicote. */
  readonly whipFrom?: "left" | "right" | "top" | "bottom";
  /** Profundidade da extrusão em px de design (0 = sem). */
  readonly extrude?: number;
  readonly extrudeColor?: string;
  readonly align?: "left" | "center" | "right";
  readonly font?: string;
  readonly weight?: number;
  readonly color?: string;
  readonly leading?: number;
  readonly tracking?: string;
  /** Início da saída (chicote para o lado oposto), em segundos. */
  readonly exitAt?: number;
  readonly style?: React.CSSProperties;
};

const extrusion = (depth: number, color: string) => {
  const steps = Math.max(1, Math.round(depth));
  return Array.from({ length: steps }, (_, i) => {
    const d = ((i + 1) / steps) * depth;
    return `${d * 0.7}px ${d}px 0 ${color}`;
  }).join(",");
};

export const PosterType: React.FC<PosterTypeProps> = ({
  lines,
  enter = "mask",
  delay = 0,
  duration = 0.4,
  stagger = 0.022,
  whipFrom = "right",
  extrude = 0,
  extrudeColor,
  align = "center",
  font,
  weight,
  color,
  leading = 0.86,
  tracking = "-0.01em",
  exitAt,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const depth = m.px(extrude);
  const out =
    exitAt === undefined ? 0 : progressAt(frame, m.fps, exitAt, 0.2, "exit");
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems:
          align === "center"
            ? "center"
            : align === "left"
              ? "flex-start"
              : "flex-end",
        fontFamily: font ?? m.theme.fonts.display,
        fontWeight: weight ?? m.theme.weights.display,
        letterSpacing: tracking,
        lineHeight: leading,
        whiteSpace: "pre",
        ...style,
      }}
    >
      {lines.map((line, li) => {
        const start = delay + (line.at ?? li * 0.08);
        const size = m.px(line.size);
        const base: React.CSSProperties = {
          fontSize: size,
          color: line.color ?? color ?? m.palette.ink,
          textShadow:
            depth > 0
              ? extrusion(depth, extrudeColor ?? m.palette.accent2)
              : undefined,
        };
        if (enter === "mask") {
          return (
            <div
              key={li}
              style={{
                ...base,
                overflow: "hidden",
                // folga para acento e extrusão não serem cortados pela máscara
                padding: `${size * 0.2}px ${depth + size * 0.03}px ${depth + size * 0.06}px`,
                margin: `${-size * 0.2}px 0 ${-(depth + size * 0.06)}px`,
                opacity: 1 - out,
                translate: `0 ${-out * size * 0.4}px`,
              }}
            >
              {[...line.text].map((ch, i) => {
                const f = frame - (start + i * stagger) * m.fps;
                const p = overshootProgress({
                  frame: Math.max(0, f),
                  fps: m.fps,
                  durationInFrames: duration * m.fps,
                  amount: 0.05,
                });
                return (
                  <span
                    key={i}
                    style={{
                      display: "inline-block",
                      translate: `0 ${(1 - p) * 125}%`,
                      rotate: `${(1 - p) * 7}deg`,
                      transformOrigin: "0 100%",
                    }}
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </span>
                );
              })}
            </div>
          );
        }
        if (enter === "slam") {
          const p = progressAt(frame, m.fps, start, duration * 0.45, "exit");
          const settle = progressAt(
            frame,
            m.fps,
            start + duration * 0.45,
            duration * 0.55,
            "enter",
          );
          // encolhe até bater, comprime 5% e volta
          const scale = 2.6 - 1.6 * p - 0.05 * p * (1 - settle);
          return (
            <div
              key={li}
              style={{
                ...base,
                scale: String(scale * (1 + 0.5 * out)),
                opacity: Math.min(1, p * 2.2) * (1 - out),
                filter:
                  p < 1 || out > 0
                    ? `blur(${m.px(14 * (1 - p) + 18 * out)}px)`
                    : undefined,
              }}
            >
              {line.text}
            </div>
          );
        }
        const p = progressAt(frame, m.fps, start, duration, "enterStrong");
        const v = 1 - p + out; // 1 = longe, 0 = parado
        const sign = whipFrom === "left" || whipFrom === "top" ? -1 : 1;
        const horizontal = whipFrom === "left" || whipFrom === "right";
        const travel = sign * (1 - p) - sign * out;
        const sigma = m.px(70) * Math.min(1, v);
        const fid = `whip-${id}-${li}`;
        return (
          <div
            key={li}
            style={{
              ...base,
              translate: horizontal
                ? `${travel * m.px(1150)}px 0`
                : `0 ${travel * m.px(1000)}px`,
              transform: horizontal
                ? `skewX(${-travel * 14}deg)`
                : `scaleY(${1 + Math.abs(travel) * 0.35})`,
              filter: sigma > 0.6 ? `url(#${fid})` : undefined,
            }}
          >
            <svg width="0" height="0" style={{ position: "absolute" }}>
              <filter id={fid} x="-40%" y="-60%" width="180%" height="220%">
                <feGaussianBlur
                  stdDeviation={horizontal ? `${sigma} 0` : `0 ${sigma}`}
                />
              </filter>
            </svg>
            {line.text}
          </div>
        );
      })}
    </div>
  );
};
