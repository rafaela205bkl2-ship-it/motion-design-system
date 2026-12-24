/**
 * "É padrão JJ, na moral." — depois do calor do brinde, o frio: a câmera recua
 * das tampinhas até o balde de gelo da JJ. A letra fica ATRÁS das garrafas.
 */
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import {
  Backdrop,
  overshootProgress,
  PosterType,
  progressAt,
  resolveEasing,
  ScriptType,
  useMotion,
} from "../../../motion";
import { GlifoJJ } from "../Logo";
import { COR, FPS, local, MANUSCRITA } from "../marca";
import { arquivo, Em, Palco } from "./comum";

const AZUL_NOITE = "#0B2A5E";

/** Névoa fria que escorre do gelo. */
const Nevoa: React.FC<{ readonly frente?: boolean }> = ({ frente = false }) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  return (
    <>
      {Array.from({ length: frente ? 5 : 7 }, (_, i) => {
        const r = (k: string) => random(`nevoa-${frente}-${k}-${i}`);
        const w = 520 + 460 * r("w");
        const x = -160 + 1240 * r("x") + (r("s") - 0.5) * 3.4 * frame;
        const y = (frente ? 1600 : 1240) + 260 * r("y") - 0.9 * frame * r("v");
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: m.px(x - w / 2),
              top: m.px(y),
              width: m.px(w),
              height: m.px(w * 0.42),
              borderRadius: "50%",
              background:
                "radial-gradient(closest-side, rgba(226,242,255,.62), rgba(226,242,255,0))",
              opacity: frente ? 0.3 : 0.7,
            }}
          />
        );
      })}
    </>
  );
};

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const recuo = interpolate(frame, [2, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing("camera"),
  });
  const deriva = 1 + 0.0007 * frame;
  // cada plano recua num ritmo: o produto muito, a letra menos, o fundo quase nada
  const plano = (de: number): React.CSSProperties => ({
    scale: String((de - (de - 1) * recuo) * deriva),
    transformOrigin: "50% 48%",
  });
  const cai = local("c4", 188) * FPS;
  const jj = overshootProgress({
    frame: Math.max(0, frame - (cai - 7)),
    fps: FPS,
    durationInFrames: 11,
    amount: 0.06,
  });
  const casario = progressAt(frame, FPS, 12 / FPS, 16 / FPS, "enterStrong");
  return (
    <>
      <AbsoluteFill style={plano(1.12)}>
        <Backdrop
          color={COR.azul}
          glows={[
            { x: 0.5, y: 0.5, size: 1700, color: "#5FA8E8", opacity: 0.85 },
          ]}
          vignette={0.3}
          grain={0.22}
        >
          <AbsoluteFill
            style={{ alignItems: "center", justifyContent: "center" }}
          >
            <Img
              src={arquivo("cordel/raios.svg")}
              style={{
                width: m.px(2500),
                flexShrink: 0,
                rotate: `${frame * 0.35}deg`,
              }}
            />
          </AbsoluteFill>
        </Backdrop>
      </AbsoluteFill>
      <AbsoluteFill style={plano(1.35)}>
        <Img
          src={arquivo("cordel/casario.svg")}
          style={{
            position: "absolute",
            width: m.px(1320),
            left: m.px(-120),
            top: m.px(1290 + (1 - casario) * 700),
          }}
        />
        <div
          style={{
            position: "absolute",
            left: m.px(-300),
            right: m.px(-300),
            top: m.px(1690),
            height: m.px(900),
            background: AZUL_NOITE,
          }}
        />
        <Em y={236}>
          <PosterType
            enter="mask"
            delay={local("c4", 160)}
            duration={0.36}
            color={COR.espuma}
            extrude={12}
            extrudeColor={AZUL_NOITE}
            leading={1}
            style={{ transform: "scaleY(1.34)", transformOrigin: "50% 0" }}
            lines={[{ text: "É PADRÃO", size: 270 }]}
          />
        </Em>
        <Em y={612}>
          <GlifoJJ largura={470} cor={COR.amarelo} extrusao={0} p={[jj, jj]} />
        </Em>
      </AbsoluteFill>
      <Nevoa />
      <AbsoluteFill style={plano(2.7)}>
        <div
          style={{
            position: "absolute",
            left: m.px(180),
            top: m.px(1730),
            width: m.px(720),
            height: m.px(110),
            borderRadius: "50%",
            background: "#04142F",
            opacity: 0.75,
            filter: `blur(${m.px(20)}px)`,
          }}
        />
        <Img
          src={arquivo("imagens/balde.webp")}
          style={{
            position: "absolute",
            width: m.px(BALDE.w),
            left: m.px(540 - BALDE.w / 2),
            top: m.px(BALDE.topo),
          }}
        />
      </AbsoluteFill>
      <Nevoa frente />
      <Em y={872} x={418}>
        <ScriptType
          text="na moral."
          font={MANUSCRITA}
          size={178}
          color={COR.espuma}
          shadow={12}
          shadowColor={AZUL_NOITE}
          rotate={-8}
          delay={local("c4", 194)}
          duration={10 / FPS}
        />
      </Em>
    </>
  );
};

const BALDE = { w: 1020, topo: 725 };

export const C4Padrao: React.FC = () => (
  <Palco fundo={AZUL_NOITE}>
    <Conteudo />
  </Palco>
);
