/**
 * Névoa procedural numa faixa horizontal, para passar NA FRENTE de um objeto e
 * integrá-lo ao fundo (ex.: base de um retrato recortado entre nuvens).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useMotion } from "../MotionProvider";
import { GLSL_NOISE, useGlCanvas } from "./useGlCanvas";

export type MistProps = {
  /** Centro da faixa (fração da altura). */
  readonly y?: number;
  /** Meia altura da faixa (fração da altura). */
  readonly spread?: number;
  /** Cor em RGB 0–1. */
  readonly color?: readonly [number, number, number];
  readonly opacity?: number;
  /** Deslocamento, em px de design por segundo (negativo = para a esquerda). */
  readonly drift?: number;
  /** Tamanho dos tufos, em px de design. */
  readonly size?: number;
  readonly speed?: number;
};

const FRAG = `${GLSL_NOISE}
uniform vec2 res; uniform vec3 color; uniform float t, shift, cell, y0, spread, alpha;
void main(){
  vec2 q = vec2(uv.x, 1.0 - uv.y);
  vec2 p = q * res / cell; p.x -= shift; p.y *= 1.5;
  float warp = fbm(p * 0.9 + vec2(0.0, t * 0.10));
  float f = fbm(p + warp * 1.4 + vec2(0.0, t * 0.06));
  float band = smoothstep(1.0, 0.0, abs(q.y - y0) / spread);
  float a = smoothstep(0.42, 0.72, f) * band * alpha;
  gl_FragColor = vec4(color * a, a);
}`;

export const Mist: React.FC<MistProps> = ({
  y = 0.6,
  spread = 0.12,
  color = [0.6, 0.6, 0.6],
  opacity = 0.6,
  drift = 30,
  size = 320,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const m = useMotion();
  const t = (frame / m.fps) * speed;
  const cell = m.px(size);
  // meia resolução: a névoa não tem detalhe fino e custa 4x menos
  const ref = useGlCanvas(FRAG, {
    t: [t],
    shift: [(t * m.px(drift)) / cell],
    cell: [cell / 2],
    y0: [y],
    spread: [spread],
    alpha: [opacity],
    color,
  });
  return (
    <AbsoluteFill>
      <canvas
        ref={ref}
        width={Math.round(width / 2)}
        height={Math.round(height / 2)}
        style={{ width: "100%", height: "100%" }}
      />
    </AbsoluteFill>
  );
};
