/**
 * ChatBubble — balão de mensagem/comentário genérico (recebida ou enviada),
 * com rabicho, nome do remetente, hora e confirmação de leitura opcionais.
 * Só o visual: anime a chegada com ObjectEnter (pop) e dê volume com Extrude3D.
 *
 * Também: TypingDots (três pontos "digitando…") e NotificationBadge (contador vermelho).
 *
 * Origem: pedido de "balões de conversa tridimensionais" e "notificações" em
 * produções que falam de mensagens e redes sociais.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { progressAt, useMotion } from "../MotionProvider";

export type ChatBubbleProps = {
  readonly text: string;
  /** "in" = recebida (esquerda), "out" = enviada (direita). */
  readonly side?: "in" | "out";
  readonly sender?: string;
  readonly senderColor?: string;
  readonly time?: string;
  /** Confirmação de leitura: 0 nenhum, 1 enviado, 2 entregue, 3 lido. */
  readonly ticks?: 0 | 1 | 2 | 3;
  readonly color?: string;
  readonly textColor?: string;
  readonly tickColor?: string;
  /** Tamanho do texto em px de design. */
  readonly size?: number;
  readonly maxWidth?: number;
  readonly font?: string;
  readonly weight?: number;
  /** Ícone/emoji antes do texto (JSX). */
  readonly icon?: React.ReactNode;
  readonly style?: React.CSSProperties;
};

const Ticks: React.FC<{ n: number; color: string; h: number }> = ({
  n,
  color,
  h,
}) => (
  <svg width={h * (n >= 2 ? 1.5 : 1)} height={h} viewBox="0 0 24 16">
    <path d="M1 9 L6 14 L15 2" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {n >= 2 ? (
      <path d="M9 13 L10 14 L19 2" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : null}
  </svg>
);

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  text,
  side = "in",
  sender,
  senderColor,
  time,
  ticks = 0,
  color,
  textColor,
  tickColor,
  size = 46,
  maxWidth = 760,
  font,
  weight = 500,
  icon,
  style,
}) => {
  const m = useMotion();
  const bg = color ?? (side === "out" ? m.palette.accent : m.palette.surface);
  const fg = textColor ?? m.palette.ink;
  const r = m.px(size * 0.75);
  const tail = m.px(size * 0.45);
  const meta = m.px(size * 0.5);
  return (
    <div
      style={{
        position: "relative",
        alignSelf: side === "out" ? "flex-end" : "flex-start",
        maxWidth: m.px(maxWidth),
        background: bg,
        color: fg,
        borderRadius: side === "out" ? `${r}px ${r}px ${m.px(8)}px ${r}px` : `${r}px ${r}px ${r}px ${m.px(8)}px`,
        padding: `${m.px(size * 0.42)}px ${m.px(size * 0.6)}px`,
        fontFamily: font ?? m.theme.fonts.body,
        fontWeight: weight,
        fontSize: m.px(size),
        lineHeight: 1.18,
        boxShadow: `0 ${m.px(14)}px ${m.px(34)}px rgba(0,0,0,0.22)`,
        ...style,
      }}
    >
      <svg
        width={tail}
        height={tail}
        viewBox="0 0 10 10"
        style={{
          position: "absolute",
          bottom: 0,
          [side === "out" ? "right" : "left"]: -tail * 0.55,
          transform: side === "out" ? undefined : "scaleX(-1)",
        }}
      >
        <path d="M0 0 C0 6 4 10 10 10 L0 10 Z" fill={bg} />
      </svg>
      {sender ? (
        <div
          style={{
            fontSize: m.px(size * 0.62),
            fontWeight: 700,
            color: senderColor ?? m.palette.accent,
            marginBottom: m.px(4),
          }}
        >
          {sender}
        </div>
      ) : null}
      <span style={{ display: "inline-flex", alignItems: "center", gap: m.px(size * 0.25) }}>
        {icon}
        {text}
      </span>
      {time || ticks ? (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: m.px(6),
            marginLeft: m.px(size * 0.5),
            fontSize: meta,
            opacity: 0.7,
            verticalAlign: "bottom",
            translate: `0 ${m.px(size * 0.15)}px`,
          }}
        >
          {time}
          {ticks ? (
            <Ticks n={ticks} h={meta} color={ticks === 3 ? (tickColor ?? m.palette.accent2) : fg} />
          ) : null}
        </span>
      ) : null}
    </div>
  );
};

/** Três pontos "digitando…", pulsando em sequência. */
export const TypingDots: React.FC<{
  readonly size?: number;
  readonly color?: string;
  readonly background?: string;
  readonly period?: number;
}> = ({ size = 22, color, background, period = 0.9 }) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  return (
    <div
      style={{
        display: "inline-flex",
        gap: m.px(size * 0.45),
        padding: `${m.px(size * 0.9)}px ${m.px(size * 1.1)}px`,
        background: background ?? m.palette.surface,
        borderRadius: m.px(size * 2),
        boxShadow: `0 ${m.px(10)}px ${m.px(26)}px rgba(0,0,0,0.2)`,
      }}
    >
      {[0, 1, 2].map((i) => {
        const ph = ((t / period - i * 0.18) % 1 + 1) % 1;
        const up = Math.max(0, Math.sin(ph * Math.PI * 2));
        return (
          <div
            key={i}
            style={{
              width: m.px(size),
              height: m.px(size),
              borderRadius: "50%",
              background: color ?? m.palette.muted,
              translate: `0 ${-up * m.px(size * 0.45)}px`,
              opacity: 0.45 + up * 0.55,
            }}
          />
        );
      })}
    </div>
  );
};

/** Contador de notificações; "pulsa" a cada mudança de valor quando `pulseAt` é dado. */
export const NotificationBadge: React.FC<{
  readonly count: number | string;
  readonly size?: number;
  readonly color?: string;
  readonly textColor?: string;
  /** Instantes (s) em que o selo dá um pulso. */
  readonly pulseAt?: number[];
  readonly style?: React.CSSProperties;
}> = ({ count, size = 70, color = "#FF3B30", textColor = "#FFFFFF", pulseAt = [], style }) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const pulse = pulseAt.reduce((acc, at) => {
    const p = progressAt(frame, m.fps, at, 0.22, "linear");
    return p > 0 && p < 1 ? Math.max(acc, Math.sin(p * Math.PI)) : acc;
  }, 0);
  return (
    <div
      style={{
        minWidth: m.px(size),
        height: m.px(size),
        padding: `0 ${m.px(size * 0.28)}px`,
        borderRadius: m.px(size),
        background: color,
        color: textColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: m.theme.fonts.body,
        fontWeight: 800,
        fontSize: m.px(size * 0.56),
        boxShadow: `0 ${m.px(6)}px ${m.px(16)}px rgba(0,0,0,0.3)`,
        border: `${m.px(size * 0.07)}px solid #FFFFFF`,
        scale: String(1 + pulse * 0.22),
        boxSizing: "border-box",
        ...style,
      }}
    >
      {count}
    </div>
  );
};
