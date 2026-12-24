/** "Não é só bebida." — em "joga a mão em cima" os copos se chocam na batida. */
import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import {
  Backdrop,
  PosterType,
  progressAt,
  Splash,
  useMotion,
} from "../../../motion";
import { COR, FPS, INICIO, local } from "../marca";
import { arquivo, Em, Palco } from "./comum";

/** Quadro local do choque (batida em 116). */
const CHOQUE = 116 - INICIO.c3;

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const chega = progressAt(
    frame,
    FPS,
    1 / FPS,
    (CHOQUE - 1) / FPS,
    (t) => t ** 2.1,
  );
  const depois = Math.max(0, frame - CHOQUE);
  const recuo = depois > 0 ? Math.exp(-depois / 5) * Math.sin(depois / 1.9) : 0;
  const tremor =
    depois > 0 ? Math.exp(-depois / 3.2) * Math.cos(depois * 2.4) : 0;
  const empurra =
    1 + 0.045 * progressAt(frame, FPS, CHOQUE / FPS, 1.6, "enter");
  const copo = (lado: -1 | 1): React.CSSProperties => ({
    position: "absolute",
    width: m.px(1400),
    left: m.px(-160),
    top: m.px(470),
    transformOrigin: lado < 0 ? "0% 60%" : "100% 60%",
    transform: `translate(${m.px(lado * ((1 - chega) * 760 - 13 + recuo * 34))}px, ${m.px((1 - chega) * 260 + recuo * -10)}px) rotate(${lado * ((1 - chega) * 15 + recuo * 2.6)}deg)`,
  });
  return (
    <AbsoluteFill
      style={{
        translate: `${m.px(tremor * 13)}px ${m.px(tremor * -17)}px`,
        scale: String(empurra),
      }}
    >
      <Backdrop
        color="#C94C08"
        glows={[
          { x: 0.52, y: 0.5, size: 1700, color: "#F29F05", opacity: 0.95 },
        ]}
        vignette={0.22}
        grain={0.2}
      >
        <AbsoluteFill
          style={{
            scale: "2",
            rotate: `${frame * 0.22}deg`,
            opacity: 0.16,
            background: `repeating-conic-gradient(from 0deg at 50% 50%, ${COR.creme} 0deg 7deg, transparent 7deg 15deg)`,
          }}
        />
      </Backdrop>
      <Em y={262}>
        <PosterType
          enter="whip"
          whipFrom="bottom"
          delay={local("c3", 104)}
          duration={0.34}
          color={COR.espuma}
          extrude={13}
          extrudeColor="#6E2703"
          leading={0.9}
          lines={[
            { text: "NÃO É SÓ", size: 252 },
            { text: "BEBIDA.", size: 304, at: 4 / FPS },
          ]}
        />
      </Em>
      <Splash
        at={CHOQUE / FPS}
        origin={[0.52, 0.46]}
        count={30}
        power={1800}
        size={44}
        seed="tras"
      />
      <Img src={arquivo("imagens/brinde-esq.webp")} style={copo(-1)} />
      <Img src={arquivo("imagens/brinde-dir.webp")} style={copo(1)} />
      <Splash
        at={CHOQUE / FPS}
        origin={[0.52, 0.47]}
        count={44}
        power={2050}
        size={66}
        foam={0.45}
        seed="frente"
      />
    </AbsoluteFill>
  );
};

export const C3Brinde: React.FC = () => (
  <Palco fundo="#C94C08">
    <Conteudo />
  </Palco>
);
