/**
 * ParticleBurst — explosão de partículas a partir de um ponto, com ícone
 * de confirmação opcional no centro.
 *
 * Observado na referência de motion de interface (ref. Spotify, 15–16 s):
 * "Música adicionada": check verde no centro e estilhaços que se espalham
 * em raios, desacelerando e sumindo.
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { progressAt, useMotion } from "../MotionProvider";

export type ParticleBurstProps = {
  readonly at: number;
  readonly x?: number;
  readonly y?: number;
  readonly count?: number;
  /** Raio final, em px de design. */
  readonly radius?: number;
  readonly duration?: number;
  readonly color?: string;
  /** Mostra um check no centro. */
  readonly check?: boolean;
  readonly label?: string;
  readonly seed?: string;
};

export const ParticleBurst: React.FC<ParticleBurstProps> = ({
  at,
  x = 0.5,
  y = 0.5,
  count = 60,
  radius = 360,
  duration = 1.1,
  color = "#E8B04B",
  check = true,
  label,
  seed = "burst",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps - at;
  if (t < 0 || t > duration + 1.2) return null;
  const p = Math.min(1, t / duration);
  const ease = 1 - Math.pow(1 - p, 3);
  const pop = progressAt(frame, m.fps, at, m.dur("enter"), "enterStrong");
  const fim = Math.max(0, Math.min(1, (t - duration - 0.6) / 0.4));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - fim }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const ang = r("a") * Math.PI * 2;
        const dist = m.px(radius) * (0.35 + 0.65 * r("d")) * ease;
        const len = m.px(6 + 22 * r("l")) * (1 - p * 0.6);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              width: len,
              height: m.px(3 + 3 * r("w")),
              background: r("c") > 0.3 ? color : "#FFF4DC",
              borderRadius: m.px(3),
              transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px) rotate(${ang}rad)`,
              opacity: (1 - p) * (0.6 + 0.4 * r("o")),
            }}
          />
        );
      })}
      {check ? (
        <div
          style={{
            position: "absolute",
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            transform: `translate(-50%, -50%) scale(${pop})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: m.px(18),
          }}
        >
          <svg width={m.px(120)} height={m.px(120)} viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="56" fill={color} />
            <circle
              cx="60"
              cy="60"
              r="58"
              fill="none"
              stroke={color}
              strokeOpacity="0.4"
              strokeWidth="2"
            />
            <path
              d="M36 62 L53 78 L86 44"
              fill="none"
              stroke="#1A120A"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="80"
              strokeDashoffset={80 * (1 - Math.min(1, t / 0.35))}
            />
          </svg>
          {label ? (
            <div
              style={{
                fontFamily: m.theme.fonts.display,
                fontWeight: 800,
                fontSize: m.px(34),
                color: "#FFF4DC",
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
