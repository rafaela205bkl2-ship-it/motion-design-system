/**
 * Explosão de objetos a partir de um ponto: saída muito rápida com arrasto,
 * giro 3D, gravidade e pouso opcional no chão. Observado no vídeo de referência
 * de aeroporto (12,0–13,3 s: a mala abre, os itens tomam a tela em ~0,5 s e caem).
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type BurstFieldProps = {
  /** Desenha o item i (o tamanho é o do próprio item). */
  readonly renderItem: (i: number) => React.ReactNode;
  readonly count?: number;
  /** Origem em px de design. */
  readonly origin: readonly [number, number];
  /** Instante da explosão, em segundos. */
  readonly delay?: number;
  /** Alcance horizontal e vertical, em px de design. */
  readonly spread?: readonly [number, number];
  /** Aceleração da queda, em px de design/s². */
  readonly gravity?: number;
  /** Faixa de alturas de pouso, em px de design. Omitida = cai para fora da tela. */
  readonly floor?: readonly [number, number];
  /** Escala do item mais distante e do mais próximo. */
  readonly scale?: readonly [number, number];
  /** Desfoque dos itens mais próximos, em px de design. */
  readonly blur?: number;
  readonly intensity?: number;
  readonly speed?: number;
  readonly seed?: string;
};

export const BurstField: React.FC<BurstFieldProps> = ({
  renderItem,
  count = 40,
  origin,
  delay = 0,
  spread = [620, 1000],
  gravity = 520,
  floor,
  scale = [0.35, 1],
  blur = 5,
  intensity = 1,
  speed = 1,
  seed = "burst",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = (frame / m.fps - delay) * m.speed * speed;
  if (t < 0) return null;
  const drag = 6.5; // 1/s — 96% do alcance em ~0,5 s, como na referência
  const reach = 1 - Math.exp(-drag * t);

  return (
    <AbsoluteFill>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const z = i / Math.max(1, count - 1); // 0 = longe, 1 = perto
        const angle = -Math.PI / 2 + (r("a") - 0.5) * Math.PI * 1.25;
        const power = (0.35 + 0.65 * Math.sqrt(r("p"))) * intensity;
        const x =
          origin[0] + Math.cos(angle) * spread[0] * 1.15 * power * reach;
        const free =
          origin[1] +
          Math.sin(angle) * spread[1] * power * reach +
          0.5 * gravity * (0.6 + z * 0.8) * t * t;
        const ground = floor
          ? floor[0] + (floor[1] - floor[0]) * (0.5 * z + 0.5 * r("f"))
          : Infinity;
        const y = Math.min(free, ground);
        // perto do chão o item deita e para de girar
        const flat = Number.isFinite(ground)
          ? Math.min(1, Math.max(0, (free - ground + 120) / 120))
          : 0;
        const spin = reach * 0.8 + t * 0.35;
        const s =
          (scale[0] + (scale[1] - scale[0]) * z * z) * (0.45 + 0.55 * reach);
        const rz = r("z") * 360 + (r("rz") - 0.5) * 420 * Math.min(spin, 1.6);
        const rx = (r("rx") - 0.5) * 420 * spin * (1 - flat) + 66 * flat;
        const ry = (r("ry") - 0.5) * 420 * spin * (1 - flat);
        // no verso, espelha de novo para o texto não aparecer invertido
        const rad = Math.PI / 180;
        const face = Math.cos(rx * rad) * Math.cos(ry * rad) < 0 ? -1 : 1;
        const b = z > 0.85 ? m.blur(blur) * (1 - flat) : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: m.px(x),
              top: m.px(y),
              filter: b > 0.05 ? `blur(${b}px)` : undefined,
              transform: `translate(-50%, -50%) perspective(${m.px(1400)}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s * face}, ${s})`,
            }}
          >
            {renderItem(i)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
