/**
 * "Oxe, não é só bebida." — a tampinha virou o sol do sertão. Em "joga a mão em
 * cima" os copos se chocam na batida, na frente da letra.
 */
import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import {
  Backdrop,
  Bunting,
  PosterType,
  progressAt,
  ScriptType,
  Splash,
  useMotion,
} from "../../../motion";
import { COR, FESTA, FPS, INICIO, local, MANUSCRITA } from "../marca";
import { arquivo, Em, Palco } from "./comum";
import { SOL } from "./Tampinha";

/** Quadro local do choque (batida em 116). */
const CHOQUE = 116 - INICIO.c3;

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const chega = progressAt(
    frame,
    FPS,
    3 / FPS,
    (CHOQUE - 3) / FPS,
    (t) => t ** 2.1,
  );
  const depois = Math.max(0, frame - CHOQUE);
  const recuo = depois > 0 ? Math.exp(-depois / 5) * Math.sin(depois / 1.9) : 0;
  const tremor =
    depois > 0 ? Math.exp(-depois / 3.2) * Math.cos(depois * 2.4) : 0;
  const empurra =
    1 + 0.045 * progressAt(frame, FPS, CHOQUE / FPS, 1.6, "enter");
  const levanta = (atraso: number) =>
    1 - progressAt(frame, FPS, atraso / FPS, 11 / FPS, "enterStrong");
  const copo = (lado: -1 | 1): React.CSSProperties => ({
    position: "absolute",
    width: m.px(1400),
    left: m.px(-160),
    top: m.px(530),
    transformOrigin: lado < 0 ? "0% 60%" : "100% 60%",
    transform: `translate(${m.px(lado * ((1 - chega) * 820 - 13 + recuo * 34))}px, ${m.px((1 - chega) * 300 + recuo * -10)}px) rotate(${lado * ((1 - chega) * 17 + recuo * 2.6)}deg)`,
  });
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
      <Em y={268}>
        <PosterType
          enter="whip"
          whipFrom="bottom"
          delay={local("c3", 104)}
          duration={0.3}
          color={COR.espuma}
          extrude={10}
          extrudeColor={COR.sombra}
          leading={1.1}
          style={{ transform: "scaleY(1.2)", transformOrigin: "50% 0" }}
          lines={[
            { text: "NÃO É SÓ", size: 262 },
            { text: "BEBIDA", size: 336, at: 3 / FPS },
          ]}
        />
      </Em>
      <Splash
        at={CHOQUE / FPS}
        origin={[0.52, 0.47]}
        count={30}
        power={1800}
        size={44}
        seed="tras"
      />
      <Img src={arquivo("imagens/brinde-esq.webp")} style={copo(-1)} />
      <Img src={arquivo("imagens/brinde-dir.webp")} style={copo(1)} />
      <Splash
        at={CHOQUE / FPS}
        origin={[0.52, 0.485]}
        count={44}
        power={2050}
        size={66}
        foam={0.45}
        seed="frente"
      />
      <div style={{ position: "absolute", left: m.px(56), top: m.px(150) }}>
        <ScriptType
          text="Oxe,"
          font={MANUSCRITA}
          size={236}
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
