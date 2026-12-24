/**
 * Líquido subindo: a próxima cena enche a tela de baixo para cima, com espuma na
 * borda. Deriva da passagem vertical de cor de ref-003 (~2,5 s e ~5,2 s),
 * trocando a borda desfocada por espuma (`public/motion/espuma.webp`, render próprio).
 */
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";

export type LiquidRiseProps = {
  /** Faixa de espuma com transparência (relativa a public/). */
  foam?: string;
  /** Altura da faixa de espuma, em px de design. */
  foamHeight?: number;
  /** Amplitude da ondulação, em px de design. */
  wave?: number;
  /** Quanto a cena que sai é empurrada para cima (0–1). */
  push?: number;
};

const LiquidRisePresentation: React.FC<
  TransitionPresentationComponentProps<LiquidRiseProps>
> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  const { width, height } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const {
    foam = "motion/espuma.webp",
    foamHeight = 520,
    wave = 26,
    push = 0.08,
  } = passedProps;

  if (presentationDirection === "exiting") {
    return (
      <AbsoluteFill style={{ translate: `0px ${-height * push * p}px` }}>
        {children}
      </AbsoluteFill>
    );
  }

  const fh = foamHeight * unit;
  // a espuma começa e termina totalmente fora da tela
  const level = height + fh * 0.6 - (height + fh * 1.2) * p;
  const amp = wave * unit * Math.sin(Math.PI * p);
  const yAt = (x: number) => level + amp * Math.sin(x * 5 + p * 9);
  const pts = Array.from({ length: 25 }, (_, i) => {
    const x = i / 24;
    // 2 px além das laterais: sem fio da cena anterior na borda
    return `${x * (width + 4) - 2}px ${yAt(x)}px`;
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath:
            p >= 1
              ? undefined
              : `polygon(${pts.join(",")}, ${width + 2}px ${height}px, -2px ${height}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
      {p > 0 && p < 1 ? (
        <Img
          src={staticFile(foam)}
          style={{
            position: "absolute",
            height: fh,
            width: Math.max(width * 1.25, fh * 3.2),
            maxWidth: "none",
            objectFit: "fill",
            left: -width * 0.12 - width * 0.08 * p,
            top: level - fh * 0.55,
            rotate: `${Math.sin(p * 6) * 1.2}deg`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** A próxima cena enche a tela como cerveja no copo. Use com `motionTiming({ duration: 0.8, easing: "wipeSmooth" })`. */
export const liquidRise = (
  props: LiquidRiseProps = {},
): TransitionPresentation<LiquidRiseProps> => ({
  component: LiquidRisePresentation,
  props,
});
