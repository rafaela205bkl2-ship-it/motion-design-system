/**
 * Legenda padrão de vídeo: texto branco com contorno escuro, centralizado na
 * base da área segura, sincronizado por tempo absoluto (como um arquivo SRT).
 *
 * Entrada e saída são dissoluções curtas (`micro`), sem deslocamento, para a
 * leitura não competir com a imagem. Origem: convenção de legendagem, para
 * produções com locução ou música cantada.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useLayout } from "../../lib/layout";
import type { EasingInput } from "../easing";
import { progressAt, useMotion, type TimeValue } from "../MotionProvider";

export type CaptionCue = {
  readonly text: string;
  /** Início e fim em segundos. */
  readonly start: number;
  readonly end: number;
};

export type CaptionsProps = {
  readonly cues: readonly CaptionCue[];
  /** Desloca todas as legendas, em segundos. */
  readonly delay?: number;
  /** Duração da dissolução de entrada e de saída. */
  readonly duration?: TimeValue;
  readonly easing?: EasingInput;
  /** Tamanho em px de design (mínimo do guia: 36). */
  readonly size?: number;
  readonly weight?: number;
  readonly color?: string;
  readonly outlineColor?: string;
  /** Espessura do contorno em px de design. */
  readonly outline?: number;
  /** Distância até a base, em px de design. Omitido = área segura do formato. */
  readonly bottom?: number;
  /** Largura máxima em px de design. */
  readonly maxWidth?: number;
  readonly speed?: number;
};

export const Captions: React.FC<CaptionsProps> = ({
  cues,
  delay = 0,
  duration = "micro",
  easing = "enter",
  size = 58,
  weight = 700,
  color = "#FFFFFF",
  outlineColor = "#1B1410",
  outline = 9,
  bottom,
  maxWidth,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const { px, pick, safe } = useLayout();
  const t = frame / m.fps - delay;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const d = Math.min(m.dur(duration, speed), (cue.end - cue.start) / 2);
  const opacity =
    progressAt(frame, m.fps, cue.start + delay, d, easing) *
    (1 - progressAt(frame, m.fps, cue.end + delay - d, d, "exit"));
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: bottom === undefined ? safe.bottom : px(bottom),
      }}
    >
      <div
        style={{
          opacity,
          maxWidth: px(
            maxWidth ?? pick({ vertical: 900, horizontal: 1500, square: 900 }),
          ),
          fontFamily: m.theme.fonts.body,
          fontWeight: weight,
          fontSize: px(size),
          lineHeight: 1.25,
          textAlign: "center",
          textWrap: "balance",
          color,
          WebkitTextStroke: `${px(outline)}px ${outlineColor}`,
          paintOrder: "stroke fill",
          strokeLinejoin: "round",
          textShadow: `0 ${px(3)}px ${px(10)}px rgba(0,0,0,0.45)`,
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};
