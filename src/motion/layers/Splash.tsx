/**
 * Respingo: gotas com balística (saem de um ponto, sobem, caem) e brilho de líquido.
 * Determinístico: mesma semente, mesmo respingo.
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type SplashProps = {
  /** Instante do impacto, em segundos. */
  readonly at?: number;
  /** Origem em fração da tela. */
  readonly origin?: readonly [number, number];
  readonly count?: number;
  /** Velocidade inicial em px de design por segundo. */
  readonly power?: number;
  /** Gravidade em px de design por s². */
  readonly gravity?: number;
  /** Abertura do leque em graus (180 = meia-volta para cima). */
  readonly spread?: number;
  /** Diâmetro máximo das gotas em px de design. */
  readonly size?: number;
  readonly color?: string;
  readonly highlight?: string;
  /** Borda escura, que dá volume de líquido. */
  readonly rim?: string;
  /** Fração de gotas de espuma (0–1) e sua cor. */
  readonly foam?: number;
  readonly foamColor?: string;
  readonly seed?: string;
};

export const Splash: React.FC<SplashProps> = ({
  at = 0,
  origin = [0.5, 0.5],
  count = 34,
  power = 1500,
  gravity = 3600,
  spread = 170,
  size = 44,
  color = "#E08A0B",
  highlight = "#FFCF55",
  rim = "#8F3D04",
  foam = 0.3,
  foamColor = "#FFF4DC",
  seed = "splash",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps - at;
  if (t <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${k}-${i}`);
        const angle = ((-90 + (r("a") - 0.5) * spread) * Math.PI) / 180;
        const v = power * (0.35 + 0.85 * r("v"));
        const vx = Math.cos(angle) * v;
        const vy = Math.sin(angle) * v + gravity * t;
        const x = Math.cos(angle) * v * t;
        const y = Math.sin(angle) * v * t + (gravity * t * t) / 2;
        const isFoam = r("f") < foam;
        const d = size * (isFoam ? 0.42 : 1) * (0.18 + 0.82 * r("s") ** 2.2);
        const stretch = Math.min(1.9, 1 + Math.hypot(vx, vy) / 2600);
        const c = isFoam ? foamColor : color;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${origin[0] * 100}%`,
              top: `${origin[1] * 100}%`,
              width: m.px(d * stretch),
              height: m.px(d / Math.sqrt(stretch)),
              marginLeft: m.px((-d * stretch) / 2),
              marginTop: m.px(-d / 2),
              translate: `${m.px(x)}px ${m.px(y)}px`,
              rotate: `${(Math.atan2(vy, vx) * 180) / Math.PI}deg`,
              borderRadius: "50%",
              background: isFoam
                ? `radial-gradient(circle at 40% 35%, #FFFFFF 0%, ${c} 60%)`
                : `radial-gradient(circle at 34% 28%, #FFFFFF 0 7%, rgba(255,255,255,0) 15%), radial-gradient(ellipse at 56% 66%, ${highlight} 0%, ${color} 48%, ${rim} 100%)`,
              opacity: Math.min(1, t * 30),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
