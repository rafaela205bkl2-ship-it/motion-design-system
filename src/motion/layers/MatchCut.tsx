/**
 * MatchCut — "metamorfose" por corte casado entre dois planos com a mesma pose.
 *
 * O quê: mostra `before` até `at`; depois troca para `after`. Duas variantes:
 *  - "negativo": corte seco com 1–2 quadros do plano novo em negativo
 *    (invertido, tingido de ciano e com as bordas brilhando), seguidos de um
 *    véu branco curto. Observado na referência de transição enviada para a
 *    produção santa-ceia-calice (gravação de 3,2 s): pessoa real até ~1,33 s,
 *    um quadro em negativo ciano com contornos brilhantes, corte para a versão
 *    gerada por IA na mesma pose (o padrão `duration.flash`, 2 q a 30 fps).
 *  - "bloom": dissolve com um brilho quente que cresce e some no meio da troca,
 *    para encerramentos mais solenes (duração padrão `dissolve`, 9 q).
 *
 * Por quê: a troca só "convence" quando o plano novo ocupa a mesma posição do
 * anterior; o flash esconde as diferenças de contorno no quadro do corte.
 *
 * `after` é montado dentro de uma <Sequence> que começa em `at`, então um
 * vídeo passado em `after` começa do seu quadro 0 no instante do corte.
 */
import React, { useId } from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion, type TimeValue } from "../MotionProvider";

export type MatchCutVariant = "negativo" | "bloom";

export type MatchCutProps = {
  /** Plano que sai (ex.: a pessoa real). */
  readonly before: React.ReactNode;
  /** Plano que entra (ex.: a versão transformada). Começa do quadro 0 em `at`. */
  readonly after: React.ReactNode;
  /** Instante do corte, em segundos (relativo à sequência onde está). */
  readonly at: number;
  readonly variant?: MatchCutVariant;
  /** Duração do flash ("negativo") ou da troca ("bloom"). */
  readonly duration?: TimeValue;
  readonly easing?: EasingInput;
  /** Cor do negativo (tinge as áreas claras do plano invertido). */
  readonly tint?: string;
  /** Força do brilho das bordas no negativo (0–1). */
  readonly glow?: number;
  /** Opacidade do véu branco logo após o negativo (0 desliga). */
  readonly veil?: number;
  /** Cor do brilho do "bloom". */
  readonly bloomColor?: string;
  /** Multiplica a intensidade (brilho, véu, bloom). */
  readonly intensity?: number;
  readonly speed?: number;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16,
  );
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Contraste do negativo (o quadro da referência tem pretos marcados, não só um véu claro). */
const NEG_CONTRAST = 1.4;

export const MatchCut: React.FC<MatchCutProps> = ({
  before,
  after,
  at,
  variant = "negativo",
  duration,
  easing = "enterSoft",
  tint = "#9FE8FF",
  glow = 0.6,
  veil = 0.35,
  bloomColor = "#FFC27A",
  intensity = 1,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const filterId = `matchcut-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const atFrame = Math.round(at * m.fps);
  const k = intensity * m.intensity;
  const len = Math.max(
    1,
    Math.round(
      m.dur(
        duration ?? (variant === "negativo" ? "flash" : "dissolve"),
        speed,
      ) * m.fps,
    ),
  );

  const afterNode = (
    <Sequence from={atFrame} layout="none" name="MatchCut: depois">
      {after}
    </Sequence>
  );

  if (variant === "bloom") {
    // a troca é centrada em `at`: começa meia duração antes
    const start = at - len / m.fps / 2;
    const p = progressAt(frame, m.fps, start, len / m.fps, easing);
    const shine = Math.sin(Math.PI * p);
    return (
      <AbsoluteFill>
        {p < 1 ? <AbsoluteFill>{before}</AbsoluteFill> : null}
        {/* o plano novo precisa existir desde o início da troca */}
        <Sequence
          from={Math.round(start * m.fps)}
          layout="none"
          name="MatchCut: depois"
        >
          <AbsoluteFill style={{ opacity: p }}>{after}</AbsoluteFill>
        </Sequence>
        {shine > 0.001 ? (
          <AbsoluteFill
            style={{
              background: `radial-gradient(ellipse at 50% 45%, ${bloomColor} 0%, ${bloomColor}00 70%)`,
              mixBlendMode: "screen",
              opacity: Math.min(1, 0.85 * shine * k),
            }}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------- "negativo"
  const flashEnd = atFrame + len;
  const inFlash = frame >= atFrame && frame < flashEnd;
  const veilLen = Math.max(1, Math.round(m.dur("micro", speed) * m.fps));
  const veilOpacity =
    veil > 0 && frame >= flashEnd
      ? interpolate(frame, [flashEnd, flashEnd + veilLen], [veil * k, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const [r, g, b] = hexToRgb(tint);
  const e = glow * k;

  return (
    <AbsoluteFill>
      {frame < atFrame ? <AbsoluteFill>{before}</AbsoluteFill> : null}
      {inFlash ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            {/* negativo em tons de cinza, com contraste, tingido pela cor `tint` */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values={[r, g, b]
                .map(
                  (c) =>
                    `${-0.3 * c * NEG_CONTRAST} ${-0.59 * c * NEG_CONTRAST} ${-0.11 * c * NEG_CONTRAST} 0 ${(c * (1 + NEG_CONTRAST)) / 2}`,
                )
                .concat("0 0 0 1 0")
                .join(" ")}
              result="neg"
            />
            {/* bordas (Laplaciano), clareadas e somadas como brilho */}
            <feConvolveMatrix
              in="SourceGraphic"
              order="3"
              kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1"
              preserveAlpha="true"
              result="edges"
            />
            <feGaussianBlur in="edges" stdDeviation={m.px(1.5)} result="soft" />
            <feComponentTransfer in="soft" result="glow">
              <feFuncR type="linear" slope={3 * e} />
              <feFuncG type="linear" slope={3 * e} />
              <feFuncB type="linear" slope={3 * e} />
            </feComponentTransfer>
            <feBlend in="glow" in2="neg" mode="screen" />
          </filter>
        </svg>
      ) : null}
      {frame >= atFrame ? (
        <AbsoluteFill
          style={{ filter: inFlash ? `url(#${filterId})` : undefined }}
        >
          {afterNode}
        </AbsoluteFill>
      ) : null}
      {veilOpacity > 0.001 ? (
        <AbsoluteFill style={{ background: "#FFFFFF", opacity: veilOpacity }} />
      ) : null}
    </AbsoluteFill>
  );
};
