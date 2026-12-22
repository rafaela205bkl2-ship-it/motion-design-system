/**
 * Revela uma imagem (título em PNG, letreiro) em fatias verticais que sobem de
 * dentro de uma máscara, uma após a outra. Com as fatias cortadas entre as
 * letras, equivale ao `TextReveal` para textos que só existem como imagem.
 * Observado em vinheta esportiva: letras do nome sobem escalonadas em ~0,5 s.
 */
import React from "react";
import { Img, useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion, type TimeValue } from "../MotionProvider";

export type SliceRevealProps = {
  readonly src: string;
  /** Tamanho final em px de design. */
  readonly width: number;
  readonly height: number;
  /** Cortes de 0 a 1 (inclui 0 e 1). Padrão: 8 fatias iguais. */
  readonly cuts?: readonly number[];
  readonly delay?: number;
  readonly duration?: TimeValue;
  /** Intervalo entre fatias, em segundos. */
  readonly stagger?: number;
  readonly from?: "bottom" | "top";
  /** Ordem: da esquerda, da direita ou do centro para fora. */
  readonly order?: "left" | "right" | "center";
  readonly easing?: EasingInput;
  /** Desfoque inicial em px de design. */
  readonly blur?: number;
  readonly intensity?: number;
  readonly speed?: number;
  readonly style?: React.CSSProperties;
};

const EQUAL = Array.from({ length: 9 }, (_, i) => i / 8);

export const SliceReveal: React.FC<SliceRevealProps> = ({
  src,
  width,
  height,
  cuts = EQUAL,
  delay = 0,
  duration = "enter",
  stagger = 0.045,
  from = "bottom",
  order = "left",
  easing = "enterStrong",
  blur = 6,
  intensity = 1,
  speed = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const n = cuts.length - 1;
  const w = m.px(width);
  const h = m.px(height);
  const dir = from === "bottom" ? 1 : -1;
  const rank = (i: number) =>
    order === "left"
      ? i
      : order === "right"
        ? n - 1 - i
        : Math.abs(i - (n - 1) / 2);
  const last =
    delay + m.stag(stagger, speed) * (n - 1) + m.dur(duration, speed);
  const box: React.CSSProperties = {
    position: "relative",
    width: w,
    height: h,
    ...style,
  };
  // montado: uma imagem só, sem emendas entre fatias
  if (frame / m.fps >= last) {
    return (
      <div style={box}>
        <Img src={src} style={{ width: w, height: h, display: "block" }} />
      </div>
    );
  }
  return (
    <div style={box}>
      {cuts.slice(0, -1).map((c, i) => {
        const p = progressAt(
          frame,
          m.fps,
          delay + rank(i) * m.stag(stagger, speed),
          m.dur(duration, speed),
          easing,
        );
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              left: c * w,
              top: 0,
              width: (cuts[i + 1] - c) * w,
              height: h,
              overflow: "hidden",
            }}
          >
            <Img
              src={src}
              style={{
                position: "absolute",
                left: -c * w,
                top: 0,
                width: w,
                height: h,
                maxWidth: "none",
                translate: `0px ${dir * (1 - p) * h}px`,
                opacity: Math.min(1, p * 2),
                filter:
                  p < 0.98
                    ? `blur(${m.blur(blur, intensity) * (1 - p)}px)`
                    : undefined,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
