/**
 * "Oxe, não é só bebida." — a tampinha virou o sol do sertão. Em "joga a mão em
 * cima" dois copos da JJ, modelados em 3D, se chocam na batida, na frente da
 * letra. Copos, líquido e respingo vêm de uma sequência de quadros (Blender).
 */
import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import {
  Backdrop,
  Bunting,
  PosterType,
  progressAt,
  ScriptType,
  useMotion,
} from "../../../motion";
import { COR, FESTA, FPS, INICIO, local, MANUSCRITA } from "../marca";
import { arquivo, Em, Palco } from "./comum";
import { SOL } from "./Tampinha";

/** Quadro local do choque (batida em 116). */
const CHOQUE = 116 - INICIO.c3;

/** Sequência 3D do brinde: quadro local da cena = número do arquivo. */
const BRINDE = { de: 10, ate: 40, respingoAte: 44, topo: 372 };

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const quadro3d: React.CSSProperties = {
    position: "absolute",
    left: 0,
    top: m.px(BRINDE.topo),
    width: m.px(1080),
    height: m.px(1600),
  };
  const depois = Math.max(0, frame - CHOQUE);
  const tremor =
    depois > 0 ? Math.exp(-depois / 3.2) * Math.cos(depois * 2.4) : 0;
  const empurra =
    1 + 0.045 * progressAt(frame, FPS, CHOQUE / FPS, 1.6, "enter");
  const levanta = (atraso: number) =>
    1 - progressAt(frame, FPS, atraso / FPS, 11 / FPS, "enterStrong");
  const camada = (
    src: string,
    largura: number,
    left: number,
    top: number,
    atraso: number,
    curso: number,
  ) => (
    <Img
      src={arquivo(`cordel/${src}.svg`)}
      style={{
        position: "absolute",
        width: m.px(largura),
        left: m.px(left),
        top: m.px(top + levanta(atraso) * curso),
      }}
    />
  );
  return (
    <AbsoluteFill
      style={{
        translate: `${m.px(tremor * 13)}px ${m.px(tremor * -17)}px`,
        scale: String(empurra),
      }}
    >
      <Backdrop
        color="#C2310C"
        glows={[
          { x: 0.5, y: 0.6, size: 1900, color: "#F28A12", opacity: 0.95 },
        ]}
        vignette={0.16}
        grain={0.24}
      />
      <Img
        src={arquivo("cordel/raios.svg")}
        style={{
          position: "absolute",
          width: m.px(1500),
          left: m.px(SOL.x - 750),
          top: m.px(SOL.y - 750),
          rotate: `${frame * 0.4}deg`,
          scale: String(1 - 0.35 * levanta(2)),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: m.px(SOL.x - SOL.r),
          top: m.px(SOL.y - SOL.r),
          width: m.px(SOL.r * 2),
          height: m.px(SOL.r * 2),
          borderRadius: "50%",
          background: COR.amarelo,
        }}
      />
      {camada("morros", 1300, -110, 1230, 3, 700)}
      {camada("mandacaru", 470, -120, 860, 5, 900)}
      {camada("mandacaru2", 370, 800, 1010, 6, 900)}
      {camada("casario", 1320, -120, 1180, 5, 800)}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: m.px(1774 + levanta(5) * 800),
          height: m.px(300),
          background: COR.tinta,
        }}
      />
      <Bunting colors={FESTA} at={-1} from={20} to={-30} sag={70} />
      <Em y={352}>
        <PosterType
          enter="whip"
          whipFrom="bottom"
          delay={local("c3", 104)}
          duration={0.3}
          color={COR.espuma}
          extrude={10}
          extrudeColor={COR.sombra}
          leading={1.02}
          style={{ transform: "scaleY(1.2)", transformOrigin: "50% 0" }}
          lines={[
            { text: "NÃO É SÓ", size: 262 },
            { text: "BEBIDA", size: 330, at: 3 / FPS },
          ]}
        />
      </Em>
      {frame >= BRINDE.de ? (
        <Img
          src={arquivo(`quadros/brinde-${Math.min(BRINDE.ate, frame)}.webp`)}
          style={{
            ...quadro3d,
            filter: `drop-shadow(0 ${m.px(26)}px ${m.px(30)}px rgba(70,18,0,.45))`,
          }}
        />
      ) : null}
      {frame >= CHOQUE && frame <= BRINDE.respingoAte ? (
        <Img src={arquivo(`quadros/respingo-${frame}.webp`)} style={quadro3d} />
      ) : null}
      <div style={{ position: "absolute", left: m.px(64), top: m.px(112) }}>
        <ScriptType
          text="Oxe,"
          font={MANUSCRITA}
          size={226}
          color={COR.amarelo}
          shadow={11}
          shadowColor={COR.sombra}
          rotate={-9}
          delay={local("c3", 118)}
          duration={8 / FPS}
        />
      </div>
    </AbsoluteFill>
  );
};

export const C3Brinde: React.FC = () => (
  <Palco fundo="#C2310C">
    <Conteudo />
  </Palco>
);
