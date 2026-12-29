/**
 * Chicote de câmera: as duas cenas correm lado a lado com rastro horizontal.
 * Observado no vídeo de referência de aeroporto (6,1–6,5 s, ~0,4 s).
 */
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import React, { useId } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

export type WhipPanProps = {
  /** Para onde a câmera gira ("right" = a imagem corre para a esquerda). */
  direction?: "left" | "right";
  /** Rastro horizontal máximo, em px de design. */
  blur?: number;
  /** Alongamento no pico, que também esconde a emenda. */
  stretch?: number;
};

const WhipPanPresentation: React.FC<
  TransitionPresentationComponentProps<WhipPanProps>
> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  const { width, height } = useVideoConfig();
  const id = `whip-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { direction = "right", blur = 90, stretch = 0.5 } = passedProps;
  const unit = Math.min(width, height) / 1080;
  const sign = direction === "right" ? -1 : 1;
  const peak = Math.sin(Math.PI * p);
  const b = blur * unit * peak;
  const shift =
    presentationDirection === "exiting" ? sign * p : -sign * (1 - p);
  const active = b > 0.3;

  return (
    <AbsoluteFill>
      {active ? (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id={id} x="-30%" y="0" width="160%" height="100%">
            <feGaussianBlur stdDeviation={`${b} 0`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          transform: `translateX(${shift * width}px) scaleX(${1 + stretch * peak})`,
          filter: active ? `url(#${id})` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Use com `motionTiming({fps, duration: "whip", easing: "camera"})`. */
export const whipPan = (
  props: WhipPanProps = {},
): TransitionPresentation<WhipPanProps> => ({
  component: WhipPanPresentation,
  props,
});
