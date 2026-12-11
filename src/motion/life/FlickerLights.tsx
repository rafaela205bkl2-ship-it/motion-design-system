/**
 * FlickerLights — brilhos de vela/lamparina que tremulam.
 *
 * O quê: halos radiais (mistura "screen") em pontos dados, com intensidade
 * e tamanho variando por ruído determinístico (soma de senoides com fases
 * aleatórias por luz). Por quê: velas paradas denunciam a foto; o tremor
 * de ±10–20% é o que o olho espera de chama. Criado para santa-ceia-calice.
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type FlickerLight = {
  /** Posição em fração do quadro. */
  readonly x: number;
  readonly y: number;
  /** Raio do halo, em px de design. */
  readonly size?: number;
  readonly color?: string;
  /** Opacidade média (0–1). */
  readonly strength?: number;
};

export type FlickerLightsProps = {
  readonly lights: FlickerLight[];
  /** Quanto a chama varia (0.15 = ±15%). */
  readonly flicker?: number;
  /** Velocidade do tremor (1 = chama calma). */
  readonly speed?: number;
  readonly intensity?: number;
  readonly seed?: string;
};

export const FlickerLights: React.FC<FlickerLightsProps> = ({
  lights,
  flicker = 0.18,
  speed = 1,
  intensity = 1,
  seed = "chama",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = (frame / m.fps) * speed * m.speed;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      {lights.map((l, i) => {
        const f1 = random(`${seed}-${i}-a`) * 6.28;
        const f2 = random(`${seed}-${i}-b`) * 6.28;
        const n =
          0.55 * Math.sin(t * 11.3 + f1) +
          0.3 * Math.sin(t * 17.9 + f2) +
          0.15 * Math.sin(t * 4.1 + f1 * 2);
        const r = m.px(l.size ?? 120) * (1 + 0.25 * flicker * n);
        const o = Math.max(
          0,
          (l.strength ?? 0.5) * intensity * m.intensity * (1 + flicker * n),
        );
        const c = l.color ?? "#FFB45A";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${l.x * 100}%`,
              top: `${l.y * 100}%`,
              width: r * 2,
              height: r * 2,
              marginLeft: -r,
              marginTop: -r,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${c} 0%, ${c}66 25%, ${c}00 70%)`,
              opacity: Math.min(1, o),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
