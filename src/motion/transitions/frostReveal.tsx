/**
 * Geada: cristais de gelo crescem das bordas até cobrir a cena e derretem do
 * centro para fora, revelando a próxima (observado em ref-005, ~14,0–14,6 s).
 *
 * A textura (`public/motion/geada.webp`, gerada por scripts/gerar-geada.py) guarda
 * no canal alfa a ORDEM de congelamento; aqui só movemos o limiar com um filtro SVG.
 */
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import React, { useId } from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { easings } from "../easing";

export type FrostRevealProps = {
  /** Textura com a ordem de congelamento no alfa (relativa a public/). */
  texture?: string;
  /** Fração da transição em que a tela fica toda congelada (0–1). */
  peak?: number;
  /** Suavidade da borda dos cristais (0,03 = nítida; 0,2 = névoa). */
  softness?: number;
  /** Desfoque da cena que congela, em px de design. */
  blur?: number;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));

const FrostRevealPresentation: React.FC<
  TransitionPresentationComponentProps<FrostRevealProps>
> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  const id = `geada-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { width, height } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const {
    texture = "motion/geada.webp",
    peak = 0.5,
    softness = 0.07,
    blur = 10,
  } = passedProps;
  const freezing = clamp(p / Math.max(0.01, peak - 0.04));
  const melting = clamp((p - peak - 0.04) / Math.max(0.01, 1 - peak - 0.04));

  if (presentationDirection === "exiting") {
    const b = blur * unit * freezing;
    return (
      <AbsoluteFill
        style={{
          filter: `blur(${b}px) saturate(${1 - 0.5 * freezing})`,
          visibility: p >= peak ? "hidden" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }

  const cover =
    p < peak ? easings.enter(freezing) : 1 - easings.camera(melting);
  // o alfa da textura vai de 0,25 (congela por último) a 1 (congela primeiro)
  const threshold = 1 - cover * (0.75 + softness);
  const slope = 1 / softness;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ visibility: p < peak ? "hidden" : undefined }}>
        {children}
      </AbsoluteFill>
      {p > 0 && p < 1 ? (
        <AbsoluteFill>
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <filter id={id} colorInterpolationFilters="sRGB">
              <feComponentTransfer>
                <feFuncA
                  type="linear"
                  slope={slope}
                  intercept={-threshold * slope}
                />
              </feComponentTransfer>
            </filter>
          </svg>
          <Img
            src={staticFile(texture)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: `url(#${id})`,
              scale: String(1.08 - 0.08 * p),
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/** Congela a cena e derrete revelando a próxima. Use com `motionTiming({ duration: 0.8, easing: "linear" })`. */
export const frostReveal = (
  props: FrostRevealProps = {},
): TransitionPresentation<FrostRevealProps> => ({
  component: FrostRevealPresentation,
  props,
});
