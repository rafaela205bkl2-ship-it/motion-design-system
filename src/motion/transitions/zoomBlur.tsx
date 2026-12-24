/**
 * Mergulho com desfoque radial: a cena que sai acelera para dentro de um ponto,
 * a que entra nasce ampliada e recua até o enquadramento.
 * Observado em ref-005: 4,07–4,60 s (mergulho) e 5,87–6,20 s (recuo longo),
 * pico de borrão em 2–3 quadros e assentamento em ~8.
 *
 * O borrão soma cópias da cena em escalas próximas (média com opacidade 1/n),
 * porque CSS/SVG não tem desfoque radial. Só há cópias durante a transição.
 */
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { easings } from "../easing";

export type ZoomBlurProps = {
  /** Ponto de fuga em fração da tela. */
  origin?: [number, number];
  /** Escala final da cena que sai. */
  exitScale?: number;
  /** Escala inicial da cena que entra. */
  enterScale?: number;
  /** Comprimento máximo do rastro (fração da escala). */
  streak?: number;
  /** Número máximo de cópias (qualidade × tempo de render). */
  samples?: number;
};

const ZoomBlurPresentation: React.FC<
  TransitionPresentationComponentProps<ZoomBlurProps>
> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  const { width, height } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const {
    origin = [0.5, 0.5],
    exitScale = 1.9,
    enterScale = 2.1,
    streak = 0.42,
    samples = 14,
  } = passedProps;
  const exiting = presentationDirection === "exiting";
  const clamp = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  // a troca acontece no pico do borrão (45%)
  const local = exiting
    ? interpolate(p, [0, 0.5], [0, 1], { ...clamp, easing: easings.exit })
    : interpolate(p, [0.4, 1], [1, 0], {
        ...clamp,
        easing: (t) => easings.enterStrong(t),
      });
  const opacity = exiting ? 1 : interpolate(p, [0.38, 0.52], [0, 1], clamp);
  const base = 1 + ((exiting ? exitScale : enterScale) - 1) * local;
  const length = streak * local;
  const n =
    length < 0.004 ? 1 : Math.max(4, Math.round(samples * Math.sqrt(local)));
  // a cena já coberta (ou ainda invisível) não é desenhada: metade do custo
  if (exiting ? p >= 0.53 : opacity <= 0) return null;
  const transformOrigin = `${origin[0] * 100}% ${origin[1] * 100}%`;
  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      {Array.from({ length: n }, (_, i) => (
        <AbsoluteFill
          key={i}
          style={{
            scale: String(base * (1 + (length * i) / Math.max(1, n - 1))),
            transformOrigin,
            opacity: 1 / (i + 1),
            filter: n > 1 ? `blur(${(1.5 + 6 * local) * unit}px)` : undefined,
          }}
        >
          {children}
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

/** Use com `motionTiming({ duration: 10 / 30, easing: "linear" })`: as curvas já estão dentro. */
export const zoomBlur = (
  props: ZoomBlurProps = {},
): TransitionPresentation<ZoomBlurProps> => ({
  component: ZoomBlurPresentation,
  props,
});
