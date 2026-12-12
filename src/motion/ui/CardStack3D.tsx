/**
 * CardStack3D — lista de cards (capa + título + subtítulo + selo) que entra
 * em cascata e rola em perspectiva.
 *
 * Observado na referência de motion de interface (ref. Spotify, 0–3 s e
 * 17–19 s): fila de músicas em cards verdes arredondados, rolando para cima
 * em 3D, com rastro de movimento nas passagens rápidas. Use dentro de
 * <CameraMotionBlur> para o rastro.
 */
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { resolveEasing, type EasingInput } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";
import { Thumb, type ThumbSource } from "./Thumb";

export type StackRow = {
  readonly title: string;
  readonly subtitle?: string;
  readonly img?: ThumbSource;
  /** Texto do selo à direita (ex.: "Lc 22"). */
  readonly tag?: string;
  /** Linha em destaque (borda e brilho). */
  readonly active?: boolean;
};

export type CardStack3DProps = {
  readonly rows: StackRow[];
  readonly x?: number;
  readonly y?: number;
  /** Largura e altura de linha, em px de design. */
  readonly width?: number;
  readonly rowHeight?: number;
  readonly gap?: number;
  readonly delay?: number;
  /** Intervalo entre as entradas das linhas (s). */
  readonly stagger?: number;
  /** Rolagem: de/para (em linhas) entre os instantes scrollAt[0] e [1]. */
  readonly scrollFrom?: number;
  readonly scrollTo?: number;
  readonly scrollAt?: [number, number];
  readonly scrollEasing?: EasingInput;
  readonly rotateX?: number;
  readonly rotateY?: number;
  readonly exitAt?: number;
  readonly accent?: string;
  readonly cardTop?: string;
  readonly cardBottom?: string;
};

export const CardStack3D: React.FC<CardStack3DProps> = ({
  rows,
  x = 0.5,
  y = 0.5,
  width = 760,
  rowHeight = 118,
  gap = 16,
  delay = 0,
  stagger = 0.07,
  scrollFrom = 0,
  scrollTo = 0,
  scrollAt = [0, 0],
  scrollEasing = "enterStrong",
  rotateX = 18,
  rotateY = -14,
  exitAt,
  accent = "#E8B04B",
  cardTop = "#3A2A18",
  cardBottom = "#22180F",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const ease = resolveEasing(scrollEasing);
  const sp =
    scrollAt[1] > scrollAt[0]
      ? ease(
          interpolate(t, scrollAt, [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        )
      : 0;
  const scroll = scrollFrom + (scrollTo - scrollFrom) * sp;
  const passo = m.px(rowHeight + gap);
  const q =
    exitAt === undefined
      ? 0
      : progressAt(frame, m.fps, exitAt, m.dur("base"), "exit");
  if (q >= 1 || t < delay) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: m.px(width),
        height: 0,
        marginLeft: -m.px(width) / 2,
        perspective: m.px(1800),
        opacity: 1 - q,
      }}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(${-scroll * passo}px) translateZ(${-m.px(300) * q}px)`,
        }}
      >
        {rows.map((r, i) => {
          const p = progressAt(
            frame,
            m.fps,
            delay + i * stagger,
            m.dur("enter"),
            "enterStrong",
          );
          if (p <= 0) return null;
          // linhas longe do centro escurecem (profundidade de leitura)
          const dist = Math.abs(i - scroll);
          const fade = Math.max(0.25, 1 - dist * 0.22);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                top: i * passo - m.px(rowHeight) / 2,
                width: m.px(width),
                height: m.px(rowHeight),
                borderRadius: m.px(22),
                background: `linear-gradient(180deg, ${cardTop} 0%, ${cardBottom} 100%)`,
                border: `${m.px(1.5)}px solid ${r.active ? accent : "#FFFFFF1A"}`,
                boxShadow: r.active
                  ? `0 0 ${m.px(40)}px ${accent}55, 0 ${m.px(16)}px ${m.px(40)}px #00000099`
                  : `0 ${m.px(16)}px ${m.px(40)}px #00000099`,
                display: "flex",
                alignItems: "center",
                gap: m.px(24),
                padding: `0 ${m.px(22)}px`,
                boxSizing: "border-box",
                opacity: Math.min(1, p * 1.4) * fade,
                transform: `translateZ(${-m.px(500) * (1 - p)}px) rotateX(${50 * (1 - p)}deg)`,
              }}
            >
              {r.img ? (
                <Thumb
                  img={r.img}
                  size={m.px(rowHeight - 28)}
                  radius={m.px(14)}
                />
              ) : null}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: m.theme.fonts.display,
                    fontWeight: 800,
                    fontSize: m.px(34),
                    color: "#FFF4DC",
                    whiteSpace: "nowrap",
                  }}
                >
                  {r.title}
                </div>
                {r.subtitle ? (
                  <div
                    style={{
                      fontFamily: m.theme.fonts.body,
                      fontWeight: 600,
                      fontSize: m.px(22),
                      color: "#FFF4DC99",
                      marginTop: m.px(4),
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r.subtitle}
                  </div>
                ) : null}
              </div>
              {r.tag ? (
                <div
                  style={{
                    fontFamily: m.theme.fonts.display,
                    fontWeight: 800,
                    fontSize: m.px(20),
                    color: accent,
                    border: `${m.px(2)}px solid ${accent}`,
                    borderRadius: 9999,
                    padding: `${m.px(6)}px ${m.px(14)}px`,
                  }}
                >
                  {r.tag}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};
