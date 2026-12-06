/**
 * RollingNumber — número que conta até o valor final (contador / odômetro).
 *
 * Observado em ref-001 (23,0–25,3 s: contador estilo odômetro, ~0,53 s, sobra ~7%).
 * Era candidato na ficha da referência; agora implementado.
 * Por padrão desenha o número com a fonte do tema; `render` permite usar
 * qualquer visual (ExtrudedText, TextReveal…), recebendo o texto formatado.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion, type TimeValue } from "../MotionProvider";

export type RollingNumberProps = {
  readonly to: number;
  readonly from?: number;
  readonly delay?: number;
  readonly duration?: TimeValue;
  readonly easing?: EasingInput;
  /** Separador de milhar ("." no padrão brasileiro). */
  readonly separator?: string;
  readonly decimals?: number;
  readonly prefix?: string;
  readonly suffix?: string;
  readonly size?: number;
  readonly color?: string;
  readonly speed?: number;
  /** Visual próprio: recebe o texto formatado e o progresso (0–1). */
  readonly render?: (text: string, progress: number) => React.ReactNode;
  readonly style?: React.CSSProperties;
};

export const formatNumber = (v: number, separator = ".", decimals = 0) => {
  const fixed = Math.abs(v).toFixed(decimals);
  const [int, dec] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return `${v < 0 ? "-" : ""}${grouped}${dec ? `,${dec}` : ""}`;
};

export const RollingNumber: React.FC<RollingNumberProps> = ({
  to,
  from = 0,
  delay = 0,
  duration = 1.2,
  easing = "enterStrong",
  separator = ".",
  decimals = 0,
  prefix = "",
  suffix = "",
  size = 160,
  color,
  speed = 1,
  render,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = progressAt(frame, m.fps, delay, m.dur(duration, speed), easing);
  const value = from + (to - from) * p;
  const rounded =
    decimals > 0 ? value : p >= 1 ? to : Math.floor(value + 1e-6);
  const text = `${prefix}${formatNumber(rounded, separator, decimals)}${suffix}`;
  if (render) return <>{render(text, p)}</>;
  return (
    <div
      style={{
        fontFamily: m.theme.fonts.display,
        fontWeight: m.theme.weights.display,
        fontSize: m.px(size),
        color: color ?? m.palette.ink,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: m.theme.displayTracking,
        ...style,
      }}
    >
      {text}
    </div>
  );
};
