/**
 * Engrave — "grava" o conteúdo da esquerda para a direita: uma borda de luz (o cinzel) avança,
 * deixando o conteúdo revelado e imóvel; faíscas finas saltam da borda. (O brilho do metal, se houver,
 * fica no próprio conteúdo — ex.: gradiente com background-clip: text animado pela produção.)
 *
 * Origem: assinatura do Vinho São Jorge — "A TRADIÇÃO PERMANECE." é gravada e não se move mais.
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { resolveEasing, type EasingInput } from "../easing";
import { useMotion } from "../MotionProvider";

export type EngraveProps = {
  readonly at: number;
  readonly duration?: number;
  readonly easing?: EasingInput;
  /** Cor da luz do cinzel (rgb "r,g,b"). */
  readonly glow?: string;
  /** Largura da borda de luz, em px de design. */
  readonly glowWidth?: number;
  /** Quantidade de faíscas. */
  readonly sparks?: number;
  readonly seed?: string;
  readonly children: React.ReactNode;
};

export const Engrave: React.FC<EngraveProps> = ({
  at,
  duration = 1.3,
  easing = "wipeSmooth",
  glow = "255,226,170",
  glowWidth = 26,
  sparks = 26,
  seed = "engrave",
  children,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const p = resolveEasing(easing)(Math.max(0, Math.min(1, (t - at) / duration)));
  const faiscas = useMemo(
    () => new Array(sparks).fill(0).map((_, i) => [0, 1, 2, 3].map((j) => random(`${seed}-${i}-${j}`))),
    [sparks, seed],
  );
  if (t < at) return <div style={{ position: "relative", visibility: "hidden" }}>{children}</div>;
  const ativo = p > 0 && p < 1;
  const gw = m.px(glowWidth);
  return (
    <div style={{ position: "relative" }}>
      <div style={{ clipPath: `inset(-20% ${100 - p * 100}% -20% -2%)` }}>{children}</div>
      {ativo ? (
        <>
          <div
            style={{
              position: "absolute",
              top: "-15%",
              bottom: "-15%",
              left: `calc(${p * 100}% - ${gw / 2}px)`,
              width: gw,
              background: `radial-gradient(ellipse at center, rgba(${glow},0.95) 0%, rgba(${glow},0.35) 35%, transparent 70%)`,
              mixBlendMode: "screen",
              filter: `blur(${gw * 0.15}px)`,
            }}
          />
          {faiscas.map((k, i) => {
            const vida = 0.35;
            const nasc = at + k[0] * duration;
            const q = (t - nasc) / vida;
            if (q < 0 || q > 1) return null;
            const x0 = (nasc - at) / duration;
            const dx = (k[1] - 0.3) * m.px(90) * q;
            const dy = (k[2] - 0.5) * m.px(120) * q + m.px(60) * q * q;
            const d = m.px(2 + 3 * k[3]);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: `calc(${resolveEasing(easing)(Math.min(1, x0)) * 100}% + ${dx}px)`,
                  top: `calc(${30 + 40 * k[2]}% + ${dy}px)`,
                  width: d,
                  height: d,
                  borderRadius: "50%",
                  background: `rgb(${glow})`,
                  boxShadow: `0 0 ${d * 3}px rgba(${glow},0.9)`,
                  opacity: 1 - q,
                }}
              />
            );
          })}
        </>
      ) : null}
    </div>
  );
};
