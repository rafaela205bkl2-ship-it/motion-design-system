/**
 * "Tem depósito." — uma pilha de DEPÓSITO, todos iguais.
 * A tela âmbar recolhe e vira o ponto final; o ponto cresce na batida e explode
 * (a explosão é a transição para a cena 2).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop, PosterType, progressAt, useMotion } from "../../../motion";
import { COR, FPS } from "../marca";
import { Palco } from "./comum";

const LINHA = 216;
const TOPO = 44;
const CORPO = 234;
/** Centro do ponto final, em px de design. */
export const PONTO = { x: 966, y: 1066, r: 30 };

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const recolhe = progressAt(frame, FPS, 0, 9 / FPS, "enterStrong");
  const pulso =
    progressAt(frame, FPS, 32 / FPS, 3 / FPS) -
    progressAt(frame, FPS, 35 / FPS, 7 / FPS);
  const tensao = progressAt(frame, FPS, 42 / FPS, 8 / FPS, "exit");
  const raio =
    PONTO.r * (1 + 0.45 * pulso + 0.9 * tensao) + (1 - recolhe) * 2000;
  return (
    <>
      <Backdrop color={COR.creme} glows={[]} vignette={0.1} grain={0.22} />
      {Array.from({ length: 9 }, (_, i) => {
        const destaque = i === 3 || i === 4;
        const lado = i % 2 ? 1 : -1;
        const entra = progressAt(
          frame,
          FPS,
          (destaque ? 99 : 2 + Math.abs(i - 3.5) * 1.6) / FPS,
          12 / FPS,
          "enterStrong",
        );
        return destaque ? null : (
          <div
            key={i}
            style={{
              position: "absolute",
              left: m.px(70),
              top: m.px(TOPO + i * LINHA),
              fontFamily: m.theme.fonts.display,
              fontWeight: 900,
              fontSize: m.px(CORPO),
              lineHeight: 0.86,
              letterSpacing: "-0.01em",
              color: COR.cremeApagado,
              translate: `${m.px(lado * ((1 - entra) * 1100 + tensao * 60 - frame * 0.5))}px 0`,
              whiteSpace: "pre",
            }}
          >
            DEPÓSITO
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: m.px(70),
          top: m.px(TOPO + 3 * LINHA),
        }}
      >
        <PosterType
          enter="mask"
          align="left"
          delay={5 / FPS}
          duration={0.36}
          leading={0.864}
          lines={[
            { text: "TEM", size: CORPO },
            { text: "DEPÓSITO", size: CORPO, at: 9 / FPS },
          ]}
        />
      </div>
      <AbsoluteFill
        style={{
          background: COR.ambar,
          clipPath: `circle(${m.px(raio)}px at ${m.px(PONTO.x)}px ${m.px(PONTO.y)}px)`,
        }}
      />
    </>
  );
};

export const C1Deposito: React.FC = () => (
  <Palco fundo={COR.creme}>
    <Conteudo />
  </Palco>
);
