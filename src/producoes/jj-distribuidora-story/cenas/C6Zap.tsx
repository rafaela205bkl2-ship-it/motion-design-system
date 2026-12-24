/** Emblema montado pelas garrafas → "Pede no zap." com número, endereço e final parado. */
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import {
  Backdrop,
  overshootProgress,
  PosterType,
  progressAt,
  resolveEasing,
  RollingNumber,
  SparklingLiquid,
  Splash,
  TextReveal,
  useMotion,
} from "../../../motion";
import { LogoMontagem } from "../Logo";
import { COR, DADOS, FPS, INICIO, local, WHATSAPP_PATH } from "../marca";
import { Em, Palco } from "./comum";

const Bolhas: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  return (
    <>
      {Array.from({ length: 22 }, (_, i) => {
        const r = (k: string) => random(`bolha-${k}-${i}`);
        const v = 90 + 170 * r("v");
        const y = 1980 - (((frame / FPS) * v + r("y") * 2100) % 2100);
        const d = 10 + 44 * r("d") ** 2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: m.px(1080 * r("x") + Math.sin(frame / 14 + i) * 9),
              top: m.px(y),
              width: m.px(d),
              height: m.px(d),
              borderRadius: "50%",
              border: `${m.px(2)}px solid rgba(255,244,220,.75)`,
              background:
                "radial-gradient(circle at 35% 30%, rgba(255,255,255,.7) 0 12%, rgba(255,255,255,0) 40%)",
              opacity: 0.55,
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
  const sobe = progressAt(frame, FPS, local("c6", 324), 13 / FPS, "camera");
  const c = local("c6", 340);
  const abre = overshootProgress({
    frame: Math.max(0, frame - (c + 0.12) * FPS),
    fps: FPS,
    durationInFrames: 12,
    amount: 0.03,
  });
  const nasce = overshootProgress({
    frame: Math.max(0, frame - c * FPS),
    fps: FPS,
    durationInFrames: 9,
    amount: 0.065,
  });
  // pulso discreto da cápsula a cada 2 batidas, depois de montada
  const g = frame + INICIO.c6 - 8;
  const fase = ((g % 24) + 24) % 24;
  const pulso = g > 372 - 8 ? Math.exp(-fase / 5) * 0.022 : 0;
  const largura = interpolate(abre, [0, 1], [196, 920]);
  return (
    <>
      <Backdrop
        color={COR.ambar}
        glows={[
          { x: 0.5, y: 0.36, size: 1500, color: "#FFC44A", opacity: 0.75 },
        ]}
        vignette={0.12}
        grain={0.16}
      >
        <Bolhas />
      </Backdrop>
      <SparklingLiquid
        level={interpolate(frame, [4, 60], [-0.08, 0.135], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: resolveEasing("enterStrong"),
        })}
        foam={0.032}
        bubbles={1}
        turbulence={0.5}
        speed={1.2}
        resolution={0.75}
      />
      <AbsoluteFill
        style={{
          translate: `0 ${m.px(interpolate(sobe, [0, 1], [0, -440]))}px`,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <LogoMontagem largura={920} inicio={0.05} />
      </AbsoluteFill>
      <Splash
        at={local("c6", 306)}
        origin={[0.5, 0.42]}
        count={24}
        power={1050}
        size={30}
        color={COR.tinta}
        highlight={COR.tinta}
        rim={COR.tinta}
        foam={0.7}
        seed="emblema"
      />
      <Em y={712}>
        <TextReveal
          text="Tem depósito. E tem a JJ."
          by="word"
          size={60}
          weight={800}
          font="body"
          delay={local("c6", 335)}
          color={COR.tinta}
        />
      </Em>
      <Em y={812}>
        <PosterType
          enter="mask"
          delay={local("c6", 331)}
          duration={0.36}
          lines={[{ text: "PEDE NO ZAP.", size: 182 }]}
        />
      </Em>
      <Em y={1026}>
        <div
          style={{
            width: m.px(largura),
            height: m.px(196),
            borderRadius: m.px(98),
            background: COR.tinta,
            scale: String(nasce * (1 + pulso)),
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            boxShadow: `0 ${m.px(18)}px ${m.px(40)}px rgba(120,50,0,.35)`,
          }}
        >
          <div
            style={{
              width: m.px(148),
              height: m.px(148),
              margin: m.px(24),
              flexShrink: 0,
              borderRadius: "50%",
              background: COR.whatsapp,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              rotate: `${(1 - nasce) * -60}deg`,
            }}
          >
            <svg width="62%" viewBox="0 0 24 24" fill="#FFFFFF">
              <path d={WHATSAPP_PATH} />
            </svg>
          </div>
          <RollingNumber
            value={DADOS.whatsapp}
            size={92}
            color={COR.espuma}
            delay={local("c6", 346)}
            duration={0.62}
            stagger={0.024}
          />
        </div>
      </Em>
      <Em y={1282} style={{ gap: m.px(8) }}>
        {DADOS.endereco.map((linha, i) => (
          <TextReveal
            key={linha}
            text={linha}
            by="word"
            size={42}
            weight={500}
            font="body"
            stagger={0.03}
            delay={local("c6", 358 + i * 4)}
            color={COR.tinta}
          />
        ))}
      </Em>
      <Em y={1452}>
        <div
          style={{
            fontFamily: m.theme.fonts.body,
            fontWeight: 500,
            fontSize: m.px(31),
            color: COR.tinta,
            opacity:
              0.9 *
              interpolate(frame, [88, 98], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: resolveEasing("enter"),
              }),
          }}
        >
          {DADOS.aviso}
        </div>
      </Em>
    </>
  );
};

export const C6Zap: React.FC = () => (
  <Palco fundo={COR.ambar}>
    <Conteudo />
  </Palco>
);
