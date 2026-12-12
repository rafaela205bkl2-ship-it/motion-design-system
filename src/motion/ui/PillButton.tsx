/**
 * PillButton — botão em pílula que aparece, é "clicado" e dispara ondas.
 *
 * Observado na referência de motion de interface (ref. Spotify, 4–7 s):
 * pílula verde surge, recebe o clique (encolhe e volta), anéis concêntricos
 * se expandem e podem tomar a tela inteira (`flood`).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { progressAt, useMotion } from "../MotionProvider";

export type PillButtonProps = {
  readonly label: React.ReactNode;
  readonly icon?: React.ReactNode;
  /** Centro em fração do quadro. */
  readonly x?: number;
  readonly y?: number;
  readonly delay?: number;
  /** Instante do clique (s). */
  readonly pressAt?: number;
  /** Depois do clique, as ondas cobrem a tela. */
  readonly flood?: boolean;
  readonly exitAt?: number;
  readonly size?: number;
  readonly color?: string;
  readonly textColor?: string;
  /** Pílula vazada (só contorno). */
  readonly outline?: boolean;
  readonly font?: string;
};

export const PillButton: React.FC<PillButtonProps> = ({
  label,
  icon,
  x = 0.5,
  y = 0.5,
  delay = 0,
  pressAt,
  flood = false,
  exitAt,
  size = 40,
  color = "#E8B04B",
  textColor = "#1A120A",
  outline = false,
  font,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const p = progressAt(frame, m.fps, delay, m.dur("enter"), "enterStrong");
  const q =
    exitAt === undefined
      ? 0
      : progressAt(frame, m.fps, exitAt, m.dur("base"), "exit");
  if (p <= 0 || q >= 1) return null;
  const dt = pressAt === undefined ? -1 : t - pressAt;
  const press = dt >= 0 && dt < 0.25 ? 1 - Math.abs(dt - 0.1) / 0.15 : 0;
  const s = (0.6 + 0.4 * p) * (1 - 0.08 * Math.max(0, press)) * (1 - 0.5 * q);
  const anel = (k: number) => {
    const d = dt - k * 0.12;
    if (d < 0) return null;
    const r = flood ? d * 2.6 : Math.min(1, d / 0.7);
    const op = flood ? Math.max(0, 1 - d / 1.4) * 0.9 : (1 - r) * 0.6;
    return (
      <div
        key={k}
        style={{
          position: "absolute",
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          width: m.px(size * 9) * (0.4 + r * (flood ? 4 : 1.2)),
          height: m.px(size * 3.4) * (0.4 + r * (flood ? 6 : 1.4)),
          transform: "translate(-50%, -50%)",
          borderRadius: 9999,
          background: flood ? `${color}${k % 2 ? "55" : "88"}` : "transparent",
          border: flood ? undefined : `${m.px(3)}px solid ${color}`,
          opacity: op,
        }}
      />
    );
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {dt >= 0 ? [0, 1, 2, 3].map(anel) : null}
      <div
        style={{
          position: "absolute",
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          transform: `translate(-50%, -50%) scale(${s})`,
          display: "flex",
          alignItems: "center",
          gap: m.px(size * 0.35),
          padding: `${m.px(size * 0.42)}px ${m.px(size * 0.95)}px`,
          borderRadius: 9999,
          background: outline
            ? "#00000055"
            : `linear-gradient(180deg, ${color} 0%, ${color}DD 100%)`,
          border: outline ? `${m.px(2.5)}px solid ${color}` : undefined,
          boxShadow: outline
            ? `0 0 ${m.px(22)}px ${color}55`
            : `0 ${m.px(10)}px ${m.px(40)}px ${color}66, inset 0 ${m.px(2)}px 0 #FFFFFF55`,
          color: outline ? color : textColor,
          fontFamily: font ?? m.theme.fonts.display,
          fontWeight: 800,
          fontSize: m.px(size),
          whiteSpace: "nowrap",
          opacity: Math.min(1, p * 1.5),
        }}
      >
        {icon}
        {label}
      </div>
    </AbsoluteFill>
  );
};
