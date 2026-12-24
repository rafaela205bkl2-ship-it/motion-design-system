/**
 * "É padrão JJ." — "sente a paz desse lugar": recuo longo a partir do macro,
 * através do vidro suado, que vai limpando.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  Condensation,
  overshootProgress,
  PosterType,
  resolveEasing,
  useMotion,
} from "../../../motion";
import { GlifoJJ } from "../Logo";
import { COR, FPS, local } from "../marca";
import { arquivo, Em, Palco } from "./comum";

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const preso = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  const recuo = interpolate(frame, [4, 34], [0, 1], {
    ...preso,
    easing: resolveEasing("camera"),
  });
  const deriva = interpolate(frame, [0, 94], [0, 1]);
  const jj = overshootProgress({
    frame: Math.max(0, frame - 41),
    fps: FPS,
    durationInFrames: 10,
    amount: 0.06,
  });
  return (
    <>
      <Condensation
        src={arquivo("imagens/tabua.jpg")}
        amount={interpolate(frame, [18, 74], [1, 0.2], {
          ...preso,
          easing: resolveEasing("wipeSmooth"),
        })}
        zoom={2.5 - 1.46 * recuo + 0.05 * (1 - deriva)}
        focus={[0.6 - 0.065 * recuo + 0.012 * deriva, 0.5 - 0.215 * recuo]}
        dropScale={1.25}
        speed={1.3}
      />
      <AbsoluteFill
        style={{
          opacity: recuo,
          background:
            "linear-gradient(180deg, #3A1404 0%, rgba(66,23,4,.94) 32%, rgba(120,44,4,0) 52%, rgba(0,0,0,0) 78%, rgba(40,14,2,.55) 100%)",
        }}
      />
      <Em y={262}>
        <PosterType
          enter="mask"
          delay={local("c4", 176)}
          duration={0.4}
          color={COR.espuma}
          extrude={12}
          lines={[{ text: "É PADRÃO", size: 250 }]}
        />
      </Em>
      <Em y={512}>
        <div
          style={{
            filter: `drop-shadow(0 ${m.px(18)}px ${m.px(24)}px rgba(30,8,0,.55))`,
          }}
        >
          <GlifoJJ
            largura={500}
            cor={COR.ambar}
            extrusao={18}
            sombra="#6E2703"
            p={[jj, jj]}
          />
        </div>
      </Em>
    </>
  );
};

export const C4Padrao: React.FC = () => (
  <Palco fundo="#3A1404">
    <Conteudo />
  </Palco>
);
