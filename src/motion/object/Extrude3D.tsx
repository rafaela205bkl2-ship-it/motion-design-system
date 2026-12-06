/**
 * Extrude3D — dá volume a qualquer forma plana (SVG, ícone, logotipo, card).
 *
 * Empilha cópias do conteúdo em profundidade (translateZ), escurecidas para
 * formar a lateral, sob uma câmera em perspectiva. Rotação X/Y animável,
 * sombra projetada no "chão" e luz na face que responde à rotação.
 * Sem WebGL: renderiza rápido em CPU e aceita qualquer JSX.
 *
 * Origem: objetos 3D com sombra suave (ref-001 12,1 s; ref-002 queda do produto)
 * e pedido de "objetos tridimensionais estilizados" das produções publicitárias.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";

export type Extrude3DProps = {
  readonly children: React.ReactNode;
  /** Espessura em px de design. */
  readonly depth?: number;
  /** Número de fatias (mais = lateral mais lisa, render mais pesado). */
  readonly layers?: number;
  /** Escurecimento da lateral (0 = igual à frente, 1 = preta). */
  readonly shade?: number;
  /** Rotação inicial → final (graus). */
  readonly rotateX?: [number, number] | number;
  readonly rotateY?: [number, number] | number;
  readonly rotateZ?: [number, number] | number;
  /** Início e duração da rotação (segundos). */
  readonly delay?: number;
  readonly duration?: number;
  readonly easing?: EasingInput;
  /** Balanço contínuo depois da rotação (graus de amplitude). */
  readonly wobble?: number;
  readonly wobblePeriod?: number;
  /** Distância da câmera em px de design (menor = perspectiva mais forte). */
  readonly perspective?: number;
  /** Sombra projetada (0–1). */
  readonly shadow?: number;
  /** Quanto a face reage à luz ao girar (0–1). */
  readonly gloss?: number;
  readonly speed?: number;
  readonly style?: React.CSSProperties;
};

const pair = (v: [number, number] | number | undefined): [number, number] =>
  v === undefined ? [0, 0] : typeof v === "number" ? [v, v] : v;

export const Extrude3D: React.FC<Extrude3DProps> = ({
  children,
  depth = 60,
  layers = 10,
  shade = 0.45,
  rotateX,
  rotateY,
  rotateZ,
  delay = 0,
  duration = 0.6,
  easing = "enterStrong",
  wobble = 0,
  wobblePeriod = 3,
  perspective = 1800,
  shadow = 0.5,
  gloss = 0.35,
  speed = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = progressAt(frame, m.fps, delay, m.dur(duration, speed), easing);
  const t = frame / m.fps;
  const [x0, x1] = pair(rotateX);
  const [y0, y1] = pair(rotateY);
  const [z0, z1] = pair(rotateZ);
  const wob = wobble
    ? Math.sin((t / wobblePeriod) * Math.PI * 2) * wobble
    : 0;
  const wob2 = wobble
    ? Math.cos((t / wobblePeriod) * Math.PI * 2 * 0.7) * wobble * 0.6
    : 0;
  const rx = x0 + (x1 - x0) * p + wob2;
  const ry = y0 + (y1 - y0) * p + wob;
  const rz = z0 + (z1 - z0) * p;
  const d = m.px(depth);
  const n = Math.max(2, layers);
  // a luz vem de cima à esquerda: a face clareia quando gira em direção a ela
  const light = 1 + gloss * 0.4 * Math.max(-0.6, Math.min(1, (-ry + rx) / 35));

  return (
    <div
      style={{
        position: "relative",
        perspective: m.px(perspective),
        ...style,
      }}
    >
      {shadow > 0 ? (
        <div
          style={{
            position: "absolute",
            left: "8%",
            right: "8%",
            bottom: `-${m.px(depth * 0.9)}px`,
            height: m.px(60),
            borderRadius: "50%",
            background: `radial-gradient(ellipse, rgba(0,0,0,${0.55 * shadow}) 0%, transparent 70%)`,
            filter: `blur(${m.px(14)}px)`,
            translate: `${ry * m.px(1.2)}px 0`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "relative",
          transformStyle: "preserve-3d",
          transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
        }}
      >
        {Array.from({ length: n }).map((_, i) => {
          const k = n - 1 - i; // de trás para frente
          const z = -(k / (n - 1)) * d;
          const dark = k === 0 ? 1 : 1 - shade * (0.55 + 0.45 * (k / n));
          return (
            <div
              key={i}
              style={{
                position: i === n - 1 ? "relative" : "absolute",
                inset: 0,
                transform: `translateZ(${z + d / 2}px)`,
                filter:
                  k === 0
                    ? Math.abs(light - 1) > 0.005
                      ? `brightness(${light})`
                      : undefined
                    : `brightness(${dark})`,
              }}
            >
              {children}
            </div>
          );
        })}
      </div>
    </div>
  );
};
