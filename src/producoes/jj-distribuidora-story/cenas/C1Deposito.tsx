/**
 * "Tem depósito." — letra gigante, papel cru. A garrafa sobe na frente da letra
 * e a tampinha salta na batida; a explosão de cor é a transição para a cena 2.
 */
import React from "react";
import { Img, useCurrentFrame } from "remotion";
import {
  Backdrop,
  PosterType,
  progressAt,
  Splash,
  useMotion,
} from "../../../motion";
import { COR, FPS } from "../marca";
import { arquivo, Em, Palco } from "./comum";

/** Quadro em que a tampinha salta (batida em 44). */
export const SALTO = 44;
/** Boca da garrafa, em px de design. */
export const BOCA = { x: 540, y: 1028 };

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const sobe = progressAt(frame, FPS, 5 / FPS, 15 / FPS, "enterStrong");
  // a garrafa treme antes de estourar e afunda com o recuo
  const pressao = progressAt(frame, FPS, 32 / FPS, 12 / FPS, "exit");
  const treme = frame < SALTO ? pressao * Math.sin(frame * 2.7) : 0;
  const recuo = frame >= SALTO ? Math.exp(-(frame - SALTO) / 4) : 0;
  const camera = 1 + 0.0012 * frame + 0.05 * pressao;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        scale: String(camera),
        transformOrigin: `50% ${(BOCA.y / 1920) * 100}%`,
      }}
    >
      <Backdrop color={COR.creme} glows={[]} vignette={0.16} grain={0.3} />
      <Em y={176}>
        <PosterType
          enter="mask"
          delay={-2 / FPS}
          duration={0.34}
          stagger={0.04}
          color={COR.tinta}
          leading={1}
          style={{ transform: "scaleY(1.16)", transformOrigin: "50% 0" }}
          lines={[{ text: "TEM", size: 500 }]}
        />
      </Em>
      <Em y={786}>
        <PosterType
          enter="mask"
          delay={8 / FPS}
          duration={0.34}
          color={COR.tinta}
          leading={1}
          style={{ transform: "scaleY(1.42)", transformOrigin: "50% 0" }}
          lines={[{ text: "DEPÓSITO", size: 264 }]}
        />
      </Em>
      <div
        style={{
          position: "absolute",
          left: m.px(treme * 5),
          top: m.px(1018 + (1 - sobe) * 1050 + recuo * 34),
          width: m.px(1080),
          rotate: `${treme * 0.5}deg`,
          transformOrigin: "50% 100%",
          filter: `drop-shadow(${m.px(26)}px ${m.px(20)}px ${m.px(26)}px rgba(60,24,4,.38))`,
        }}
      >
        <Img
          src={arquivo(
            `imagens/${frame < SALTO ? "garrafa" : "garrafa-aberta"}.webp`,
          )}
          style={{ width: "100%", display: "block" }}
        />
      </div>
      <Splash
        at={(SALTO - 1) / FPS}
        origin={[0.5, BOCA.y / 1920]}
        count={56}
        power={2500}
        spread={74}
        size={50}
        foam={0.75}
        seed="espuma"
      />
    </div>
  );
};

export const C1Deposito: React.FC = () => (
  <Palco fundo={COR.creme}>
    <Conteudo />
  </Palco>
);
