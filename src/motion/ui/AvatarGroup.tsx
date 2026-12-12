/**
 * AvatarGroup — pílula com rostos sobrepostos e contador.
 *
 * Observado na referência de motion de interface (ref. Spotify, 6–7 s):
 * pílula com três avatares sobrepostos + número, ao lado de botões
 * "Convidar"/"Sair". Os rostos entram um a um, com pequeno salto.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { progressAt, useMotion } from "../MotionProvider";
import { Thumb, type ThumbSource } from "./Thumb";

export type AvatarGroupProps = {
  readonly avatars: ThumbSource[];
  readonly count?: string;
  readonly label?: string;
  readonly x?: number;
  readonly y?: number;
  readonly size?: number;
  readonly delay?: number;
  readonly stagger?: number;
  readonly exitAt?: number;
  readonly accent?: string;
};

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  avatars,
  count,
  label,
  x = 0.5,
  y = 0.5,
  size = 84,
  delay = 0,
  stagger = 0.08,
  exitAt,
  accent = "#E8B04B",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = progressAt(frame, m.fps, delay, m.dur("enter"), "enterStrong");
  const q =
    exitAt === undefined
      ? 0
      : progressAt(frame, m.fps, exitAt, m.dur("base"), "exit");
  if (p <= 0 || q >= 1) return null;
  const n = avatars.length;
  const cp = progressAt(
    frame,
    m.fps,
    delay + n * stagger,
    m.dur("enter"),
    "enterStrong",
  );
  return (
    <div
      style={{
        position: "absolute",
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        transform: `translate(-50%, -50%) scale(${(0.7 + 0.3 * p) * (1 - 0.3 * q)})`,
        opacity: Math.min(1, p * 1.5) * (1 - q),
        display: "flex",
        alignItems: "center",
        gap: m.px(20),
        padding: `${m.px(12)}px ${m.px(28)}px ${m.px(12)}px ${m.px(14)}px`,
        borderRadius: 9999,
        background: "#120D09CC",
        border: `${m.px(2.5)}px solid ${accent}`,
        boxShadow: `0 0 ${m.px(30)}px ${accent}44`,
      }}
    >
      <div style={{ display: "flex" }}>
        {avatars.map((a, i) => {
          const ai = progressAt(
            frame,
            m.fps,
            delay + i * stagger,
            m.dur("enter"),
            "enterStrong",
          );
          return (
            <div
              key={i}
              style={{
                marginLeft: i ? -m.px(size * 0.32) : 0,
                transform: `scale(${ai}) translateY(${m.px(20) * (1 - ai)}px)`,
                opacity: ai,
              }}
            >
              <Thumb
                img={a}
                size={m.px(size)}
                radius="50%"
                border={`${m.px(3)}px solid #120D09`}
              />
            </div>
          );
        })}
      </div>
      {count ? (
        <div
          style={{
            fontFamily: m.theme.fonts.display,
            fontWeight: 800,
            fontSize: m.px(size * 0.5),
            color: "#FFF4DC",
            opacity: cp,
          }}
        >
          {count}
        </div>
      ) : null}
      {label ? (
        <div
          style={{
            fontFamily: m.theme.fonts.body,
            fontWeight: 700,
            fontSize: m.px(size * 0.32),
            color: accent,
            opacity: cp,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
