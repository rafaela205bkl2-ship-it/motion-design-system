/**
 * Typewriter — texto digitado com cursor, palavra-chave em destaque e
 * palavra riscada que é trocada.
 *
 * Observado na referência de motion de interface (ref. Spotify, 8–9 s):
 * "Ouça música com os *amigos*" digitado com cursor; a palavra final sai na
 * cor de destaque. Marcação: *palavra* = destaque; ~palavra~ = riscada em
 * `strikeAt` (s).
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type TypewriterProps = {
  readonly text: string;
  /** Início da digitação (s). */
  readonly delay?: number;
  /** Caracteres por segundo. */
  readonly cps?: number;
  readonly size?: number;
  readonly font?: string;
  readonly weight?: number;
  readonly italic?: boolean;
  readonly color?: string;
  readonly highlightColor?: string;
  /** Mostra o cursor piscando. */
  readonly caret?: boolean;
  /** Instante em que o ~trecho~ é riscado (s). */
  readonly strikeAt?: number;
  /** Instante em que o texto some (s). */
  readonly exitAt?: number;
  readonly align?: "left" | "center";
  readonly maxWidth?: number;
  readonly speed?: number;
};

type Pedaco = { txt: string; tipo: "n" | "h" | "s" };

const partir = (s: string): Pedaco[] =>
  s
    .split(/(\*[^*]+\*|~[^~]+~)/)
    .filter(Boolean)
    .map((p) =>
      p.startsWith("*")
        ? { txt: p.slice(1, -1), tipo: "h" }
        : p.startsWith("~")
          ? { txt: p.slice(1, -1), tipo: "s" }
          : { txt: p, tipo: "n" },
    );

export const Typewriter: React.FC<TypewriterProps> = ({
  text,
  delay = 0,
  cps = 22,
  size = 64,
  font,
  weight = 800,
  italic = false,
  color = "#F6EBDD",
  highlightColor = "#E8B04B",
  caret = true,
  strikeAt,
  exitAt,
  align = "left",
  maxWidth = 1200,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  if (t < delay) return null;
  const sair =
    exitAt !== undefined ? Math.min(1, Math.max(0, (t - exitAt) / 0.2)) : 0;
  if (sair >= 1) return null;
  let restante = Math.floor((t - delay) * cps * speed * m.speed);
  const pedacos = partir(text);
  const total = pedacos.reduce((a, p) => a + p.txt.length, 0);
  const risco =
    strikeAt === undefined
      ? 0
      : Math.min(1, Math.max(0, (t - strikeAt) / 0.25));
  const piscando = Math.floor(t * 2.2) % 2 === 0 || restante < total;
  return (
    <div
      style={{
        fontFamily: font ?? m.theme.fonts.display,
        fontWeight: weight,
        fontStyle: italic ? "italic" : "normal",
        fontSize: m.px(size),
        lineHeight: 1.12,
        color,
        textAlign: align,
        maxWidth: m.px(maxWidth),
        opacity: 1 - sair,
        transform: `translateY(${-m.px(20) * sair}px)`,
        letterSpacing: -m.px(size * 0.015),
      }}
    >
      {pedacos.map((p, i) => {
        const n = Math.max(0, Math.min(p.txt.length, restante));
        restante -= p.txt.length;
        if (n === 0) return null;
        const vis = p.txt.slice(0, n);
        if (p.tipo === "n") return <span key={i}>{vis}</span>;
        return (
          <span
            key={i}
            style={{
              color: p.tipo === "h" ? highlightColor : color,
              position: "relative",
              opacity: p.tipo === "s" ? 1 - 0.55 * risco : 1,
              textShadow:
                p.tipo === "h"
                  ? `0 0 ${m.px(24)}px ${highlightColor}66`
                  : undefined,
            }}
          >
            {vis}
            {p.tipo === "s" && risco > 0 ? (
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: "52%",
                  height: m.px(size * 0.08),
                  width: `${risco * 100}%`,
                  background: highlightColor,
                  borderRadius: m.px(4),
                }}
              />
            ) : null}
          </span>
        );
      })}
      {caret && piscando ? (
        <span
          style={{
            display: "inline-block",
            width: m.px(size * 0.06),
            height: m.px(size * 0.95),
            background: highlightColor,
            marginLeft: m.px(6),
            verticalAlign: "-0.12em",
          }}
        />
      ) : null}
    </div>
  );
};
