/**
 * Sway — oscilação lenta e orgânica para "dar vida" a uma imagem parada
 * (respiração, aceno de cabeça, mão que ergue um objeto).
 *
 * O quê: aplica escala, rotação e deslocamento periódicos em torno de um pivô.
 * Por quê: em planos provisórios (still no lugar de vídeo), movimentos de
 * 0,3–1% já tiram a sensação de foto. Criado para a produção santa-ceia-calice.
 * A curva soma duas senoides (período e período × 1,618) para não parecer
 * um pêndulo mecânico.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type SwayProps = {
  readonly children: React.ReactNode;
  /** Pivô em fração do quadro (ex.: [0.5, 1] = centro da base). */
  readonly pivot?: [number, number];
  /** Período principal, em segundos (respiração ≈ 3–4 s). */
  readonly period?: number;
  /** Fase inicial (0–1), para dessincronizar camadas. */
  readonly phase?: number;
  /** Escala máxima (0.006 = ±0,6%). */
  readonly scale?: number;
  /** Escala só no eixo vertical (respiração), em vez de uniforme. */
  readonly vertical?: boolean;
  /** Rotação máxima, em graus. */
  readonly rotate?: number;
  /** Deslocamento máximo, em px de design. */
  readonly x?: number;
  readonly y?: number;
  /** Atraso antes de começar, em segundos (entra suavemente). */
  readonly delay?: number;
  readonly speed?: number;
  readonly intensity?: number;
};

export const Sway: React.FC<SwayProps> = ({
  children,
  pivot = [0.5, 1],
  period = 3.4,
  phase = 0,
  scale = 0,
  vertical = false,
  rotate = 0,
  x = 0,
  y = 0,
  delay = 0,
  speed = 1,
  intensity = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = m.dur(period, speed);
  const t = Math.max(0, frame / m.fps - delay);
  const w = (2 * Math.PI) / p;
  // entra de 0 a 1 em meio período, para não "saltar" no primeiro quadro
  const ramp = Math.min(1, t / (p / 2));
  const k = ramp * intensity * m.intensity;
  const a = Math.sin(w * t + phase * 2 * Math.PI);
  const b = Math.sin((w / 1.618) * t + phase * 5.1);
  const s = 1 + scale * k * (0.75 * a + 0.25 * b);
  return (
    <AbsoluteFill
      style={{
        transformOrigin: `${pivot[0] * 100}% ${pivot[1] * 100}%`,
        transform: `translate(${m.px(x) * k * b}px, ${m.px(y) * k * a}px) rotate(${rotate * k * (0.6 * b + 0.4 * a)}deg) scale(${vertical ? 1 : s}, ${s})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
