/**
 * Dá movimento a uma FOTO de céu: as nuvens fluem de verdade (a imagem é
 * arrastada por um campo de fluxo, em duas fases que se cruzam, sem salto) e
 * os raios de luz tremulam. Origem: pedido de animar uma arte estática.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useMotion } from "../MotionProvider";
import { GLSL_NOISE, useGlCanvas } from "./useGlCanvas";

export type LivingSkyProps = {
  /** Foto de fundo (staticFile). Cobre a tela, centralizada. */
  readonly src: string;
  /** Distância percorrida pelas nuvens em cada ciclo, em px de design. */
  readonly flow?: number;
  /** Duração do ciclo, em segundos. */
  readonly period?: number;
  /** Ponto de onde as nuvens se afastam e de onde a luz desce (fração da tela). */
  readonly origin?: [number, number];
  /** Intensidade do tremular dos raios (0 = parados). */
  readonly rays?: number;
  readonly intensity?: number;
  readonly speed?: number;
};

const FRAG = `${GLSL_NOISE}
uniform sampler2D tex; uniform vec2 res, image, origin;
uniform float t, flow, rays;
vec3 photo(vec2 q){ // q em fração da tela, y para baixo; borda espelhada
  q = 1.0 - abs(1.0 - mod(q, 2.0));
  float k = max(res.x / image.x, res.y / image.y);
  vec2 s = (q - 0.5) * res / (image * k) + 0.5;
  return texture2D(tex, vec2(s.x, 1.0 - s.y)).rgb;
}
void main(){
  vec2 q = vec2(uv.x, 1.0 - uv.y);
  float aspect = res.y / res.x;
  vec2 d = vec2(q.x - origin.x, (q.y - origin.y) * aspect);
  // cone de luz: ali a foto não escorre, só a luz tremula
  float cone = smoothstep(0.62, 0.30, abs(d.x) / (0.55 + 0.35 * d.y)) * smoothstep(0.95, 0.45, d.y);
  // afasta-se do centro e sobe, com redemoinhos lentos
  vec2 n = vec2(q.x, q.y * aspect) * 3.2;
  vec2 swirl = vec2(noise(n + 3.7), noise(n + 41.3)) - 0.5;
  vec2 v = vec2(clamp(d.x * 2.6, -1.0, 1.0), -0.28) + swirl * 1.1;
  v *= flow * (1.0 - 0.9 * cone);
  v.y /= aspect;
  float ph = t + noise(n * 1.3 + 9.0) * 0.6;
  float a = fract(ph), b = fract(ph + 0.5);
  float w = abs(1.0 - 2.0 * a);
  vec3 c = mix(photo(q - v * (a - 0.5)), photo(q - v * (b - 0.5)), w);
  float ang = d.x / (d.y + 0.9);
  float beam = noise(vec2(ang * 16.0 + t * 1.1, t * 1.6)) * 0.6 + noise(vec2(ang * 38.0 - t * 1.7, t * 2.1 + 7.0)) * 0.4;
  c *= 1.0 + rays * cone * (beam - 0.42) * 2.0;
  // sombra e luz passando devagar pelas nuvens
  c *= 1.0 + 0.22 * (1.0 - cone) * (fbm(n * 0.6 - vec2(t * 0.5, -t * 0.2)) - 0.47) * 2.0;
  gl_FragColor = vec4(c, 1.0);
}`;

export const LivingSky: React.FC<LivingSkyProps> = ({
  src,
  flow = 90,
  period = 7,
  origin = [0.5, 0],
  rays = 0.3,
  intensity = 1,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const m = useMotion();
  const ref = useGlCanvas(
    FRAG,
    {
      t: [((frame / m.fps) * speed) / period],
      flow: [m.dist(flow, intensity) / width],
      rays: [rays * intensity],
      origin,
    },
    src,
  );
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={width} height={height} />
    </AbsoluteFill>
  );
};
