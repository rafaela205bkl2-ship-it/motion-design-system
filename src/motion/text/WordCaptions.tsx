/**
 * WordCaptions — legenda corrida palavra a palavra, sincronizada com a fala.
 *
 * O quê: recebe as palavras com tempo (segundos), agrupa em blocos curtos
 * (quebra em pontuação ou a cada `maxWords`) e mostra um bloco por vez; cada
 * palavra "nasce" no instante em que é dita. Palavras de `emphasis` saem numa
 * segunda fonte (ex.: serifada itálica grande), numa linha própria.
 *
 * Por quê: padrão das referências de Reels da produção ceia-do-senhor-reels:
 * legenda em caixa alta, sem-serifa larga e amarela, em blocos de 2–4
 * palavras que trocam rápido; palavras-chave destacadas em serifada.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion, type TimeValue } from "../MotionProvider";

export type CaptionWord = {
  /** Texto da palavra (pode trazer pontuação). */
  readonly w: string;
  /** Início e fim em segundos. */
  readonly s: number;
  readonly e: number;
};

export type CaptionFont = {
  readonly family: string;
  readonly weight?: number;
  readonly style?: "normal" | "italic";
  /** font-stretch em % (125 = expandida). */
  readonly stretch?: number;
  /** Tamanho em px de design. */
  readonly size: number;
  readonly color: string;
  readonly uppercase?: boolean;
  readonly letterSpacing?: number;
};

export type WordCaptionsProps = {
  readonly words: CaptionWord[];
  readonly font: CaptionFont;
  /** Fonte das palavras de destaque. */
  readonly emphasisFont?: CaptionFont;
  /** Índices (em `words`) das palavras de destaque. */
  readonly emphasis?: number[];
  readonly maxWords?: number;
  /** Atraso para o bloco sumir depois da última palavra (s). */
  readonly linger?: number;
  /** Centro vertical do bloco, em fração da altura. */
  readonly y?: number;
  /** Largura máxima, em px de design. */
  readonly maxWidth?: number;
  /** Entrada de cada palavra. */
  readonly duration?: TimeValue;
  readonly easing?: EasingInput;
  /** Deslocamento da entrada, em px de design. */
  readonly rise?: number;
  readonly shadow?: string;
  /** Desloca a legenda no tempo (s), se o áudio não começa em 0. */
  readonly offset?: number;
  readonly speed?: number;
};

type Bloco = { ini: number; fim: number; idx: number[] };

const agrupar = (
  words: CaptionWord[],
  emphasis: Set<number>,
  maxWords: number,
  linger: number,
): Bloco[] => {
  const blocos: Bloco[] = [];
  let atual: number[] = [];
  const fechar = () => {
    if (atual.length) blocos.push({ ini: 0, fim: 0, idx: atual });
    atual = [];
  };
  words.forEach((w, i) => {
    atual.push(i);
    const pont = /[.,!?;:]$/.test(w.w);
    const proxEnf =
      emphasis.has(i + 1) && !emphasis.has(i) && atual.length >= 2;
    if (pont || atual.length >= maxWords || proxEnf) fechar();
  });
  fechar();
  blocos.forEach((b, k) => {
    b.ini = words[b.idx[0]].s;
    const ultimo = words[b.idx[b.idx.length - 1]].e;
    const prox = blocos[k + 1] ? words[blocos[k + 1].idx[0]].s : Infinity;
    b.fim = Math.min(prox, ultimo + linger);
  });
  return blocos;
};

export const WordCaptions: React.FC<WordCaptionsProps> = ({
  words,
  font,
  emphasisFont,
  emphasis = [],
  maxWords = 3,
  linger = 0.6,
  y = 0.68,
  maxWidth = 900,
  duration = "micro",
  easing = "enterSoft",
  rise = 18,
  shadow = "0 4px 22px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.6)",
  offset = 0,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const enf = useMemo(() => new Set(emphasis), [emphasis]);
  const blocos = useMemo(
    () => agrupar(words, enf, maxWords, linger),
    [words, enf, maxWords, linger],
  );
  const t = frame / m.fps - offset;
  const bloco = blocos.find((b) => t >= b.ini && t < b.fim);
  if (!bloco) return null;

  const estilo = (f: CaptionFont): React.CSSProperties => ({
    fontFamily: f.family,
    fontWeight: f.weight ?? 400,
    fontStyle: f.style ?? "normal",
    fontStretch: f.stretch ? `${f.stretch}%` : undefined,
    fontSize: m.px(f.size),
    color: f.color,
    textTransform: f.uppercase ? "uppercase" : undefined,
    letterSpacing: f.letterSpacing ? m.px(f.letterSpacing) : undefined,
    lineHeight: 0.98,
  });

  // palavras do mesmo tipo seguidas ficam na mesma linha; destaque vai para linha própria
  const linhas: { enf: boolean; idx: number[] }[] = [];
  bloco.idx.forEach((i) => {
    const e = enf.has(i) && Boolean(emphasisFont);
    const ult = linhas[linhas.length - 1];
    if (ult && ult.enf === e) ult.idx.push(i);
    else linhas.push({ enf: e, idx: [i] });
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: `${y * 100}%`,
          transform: "translate(-50%, -50%)",
          width: m.px(maxWidth),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          textShadow: shadow,
          gap: m.px(6),
        }}
      >
        {linhas.map((l, k) => (
          <div
            key={k}
            style={{
              ...estilo(l.enf ? emphasisFont! : font),
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              columnGap: "0.28em",
            }}
          >
            {l.idx.map((i) => {
              const p = progressAt(
                frame,
                m.fps,
                words[i].s + offset,
                m.dur(duration, speed),
                easing,
              );
              if (p <= 0)
                return (
                  <span key={i} style={{ opacity: 0 }}>
                    {words[i].w}
                  </span>
                );
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    opacity: p,
                    transform: `translateY(${m.px(rise) * (1 - p)}px) scale(${0.9 + 0.1 * p})`,
                  }}
                >
                  {words[i].w}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
