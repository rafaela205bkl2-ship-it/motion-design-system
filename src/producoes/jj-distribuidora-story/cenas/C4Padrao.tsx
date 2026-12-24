/**
 * "É padrão JJ, na moral." — "sente a paz desse lugar": a câmera sai de dentro do
 * copo, por vidro suado, e revela o fim de tarde. A letra fica ATRÁS dos copos.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  Condensation,
  overshootProgress,
  PosterType,
  resolveEasing,
  ScriptType,
} from "../../../motion";
import { GlifoJJ } from "../Logo";
import { COR, FPS, local, MANUSCRITA } from "../marca";
import { arquivo, Em, Palco } from "./comum";

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const preso = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  const recuo = interpolate(frame, [4, 32], [0, 1], {
    ...preso,
    easing: resolveEasing("camera"),
  });
  const deriva = interpolate(frame, [0, 90], [0, 1]);
  const jj = overshootProgress({
    frame: Math.max(0, frame - 34),
    fps: FPS,
    durationInFrames: 11,
    amount: 0.06,
  });
  const zoom = 2.9 - 1.84 * recuo + 0.05 * (1 - deriva);
  const foco = [0.62 - 0.12 * recuo, 0.735 - 0.235 * recuo] as const;
  const vidro = {
    amount: interpolate(frame, [16, 62], [1, 0.12], {
      ...preso,
      easing: resolveEasing("wipeSmooth"),
    }),
    zoom,
    focus: foco,
    dropScale: 1.25,
    speed: 1.3,
  };
  // a letra acompanha a câmera, como se estivesse no cenário
  const letra: React.CSSProperties = {
    scale: String(zoom / 1.06),
    transformOrigin: "50% 50%",
    translate: `${(0.5 - foco[0]) * zoom * 100}% ${(0.5 - foco[1]) * zoom * 100}%`,
  };
  return (
    <>
      <Condensation src={arquivo("imagens/tabua-feira.jpg")} {...vidro} />
      <AbsoluteFill style={letra}>
        <Em y={236}>
          <PosterType
            enter="mask"
            delay={local("c4", 170)}
            duration={0.36}
            color={COR.espuma}
            extrude={10}
            extrudeColor={COR.sombra}
            leading={1}
            style={{ transform: "scaleY(1.3)", transformOrigin: "50% 0" }}
            lines={[{ text: "É PADRÃO", size: 270 }]}
          />
        </Em>
        <Em y={640}>
          <GlifoJJ largura={620} cor={COR.tinta} extrusao={0} p={[jj, jj]} />
        </Em>
      </AbsoluteFill>
      <Condensation
        src={arquivo("imagens/tabua-copos.webp")}
        cutout
        {...vidro}
      />
      <Em y={902} x={412}>
        <ScriptType
          text="na moral."
          font={MANUSCRITA}
          size={188}
          color={COR.espuma}
          shadow={11}
          shadowColor={COR.sombra}
          rotate={-8}
          delay={local("c4", 190)}
          duration={10 / FPS}
        />
      </Em>
    </>
  );
};

export const C4Padrao: React.FC = () => (
  <Palco fundo="#3A1404">
    <Conteudo />
  </Palco>
);
