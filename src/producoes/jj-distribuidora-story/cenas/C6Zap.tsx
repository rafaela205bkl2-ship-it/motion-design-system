/**
 * O filme inteiro recua para dentro de um celular (ref-007, 10,3–11,5 s). As
 * garrafas da logo orbitam o aparelho; ele cai, e a pílula da câmera fica e vira
 * o botão do WhatsApp.
 */
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  Sequence,
  useCurrentFrame,
} from "remotion";
import {
  Backdrop,
  Bunting,
  overshootProgress,
  PosterType,
  progressAt,
  resolveEasing,
  RollingNumber,
  ScriptType,
  SparklingLiquid,
  Splash,
  TextReveal,
  useMotion,
} from "../../../motion";
import { GlifoJJ, LogoMontagem } from "../Logo";
import {
  COR,
  DADOS,
  FESTA,
  FPS,
  INICIO,
  local,
  MANUSCRITA,
  WHATSAPP_PATH,
} from "../marca";
import { C5Barril } from "./C5Barril";
import { arquivo, Em, Palco } from "./comum";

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

const TELA = { w: 316, h: 640 };

/** O aparelho: começa do tamanho da tela e encolhe com a cena 5 dentro. */
const Celular: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = progressAt(frame, FPS, 0, 14 / FPS, "camera");
  const cai = progressAt(
    frame,
    FPS,
    local("c6", 297),
    11 / FPS,
    (t) => t ** 2.2,
  );
  if (cai >= 1) return null;
  const w = 1080 + (TELA.w - 1080) * p;
  const h = 1920 + (TELA.h - 1920) * p;
  const cabe = Math.max(w / 1080, h / 1920);
  const aro = 13 * p;
  return (
    <div
      style={{
        position: "absolute",
        left: m.px(540 - w / 2 - aro),
        top: m.px(960 - h / 2 - aro + cai * 1500),
        width: m.px(w + aro * 2),
        height: m.px(h + aro * 2),
        borderRadius: m.px(64 * p),
        background: COR.tinta,
        rotate: `${cai * 24}deg`,
        boxShadow: `0 ${m.px(40 * p)}px ${m.px(70 * p)}px rgba(110,46,0,${0.5 * p})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: m.px(aro),
          top: m.px(aro),
          width: m.px(w),
          height: m.px(h),
          borderRadius: m.px(52 * p),
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: m.px(1080),
            height: m.px(1920),
            left: m.px((w - 1080 * cabe) / 2),
            top: m.px((h - 1920 * cabe) / 2),
            transformOrigin: "0 0",
            scale: String(cabe),
          }}
        >
          <Sequence from={INICIO.c5 - INICIO.c6}>
            <C5Barril />
          </Sequence>
        </div>
      </div>
    </div>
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
  // a pílula da câmera do celular: solta-se, espera e vira o botão
  const surge = progressAt(frame, FPS, local("c6", 286), 7 / FPS, "enter");
  const solta = overshootProgress({
    frame: Math.max(0, frame - local("c6", 296) * FPS),
    fps: FPS,
    durationInFrames: 12,
    amount: 0.05,
  });
  const nasce = overshootProgress({
    frame: Math.max(0, frame - c * FPS),
    fps: FPS,
    durationInFrames: 9,
    amount: 0.05,
  });
  const jj = overshootProgress({
    frame: Math.max(0, frame - local("c6", 347) * FPS),
    fps: FPS,
    durationInFrames: 9,
    amount: 0.06,
  });
  // pulso discreto da cápsula a cada 2 batidas, depois de montada
  const g = frame + INICIO.c6 - 8;
  const fase = ((g % 24) + 24) % 24;
  const pulso = g > 372 - 8 ? Math.exp(-fase / 5) * 0.022 : 0;
  const largura =
    interpolate(surge, [0, 1], [30, 92]) + 88 * solta + 16 * nasce + 724 * abre;
  const altura = 28 + 24 * solta + 144 * nasce;
  const yPilula = interpolate(solta, [0, 1], [670, 1262]) - 138 * nasce;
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
      {(
        [
          ["mandacaru", 250, -64, 1512],
          ["mandacaru2", 250, 880, 1512],
          ["casario", 1180, -50, 1436],
        ] as const
      ).map(([nome, largo, x, y]) => (
        <Img
          key={nome}
          src={arquivo(`cordel/${nome}.svg`)}
          style={{
            position: "absolute",
            width: m.px(largo),
            left: m.px(x),
            top: m.px(
              y +
                700 *
                  (1 -
                    progressAt(
                      frame,
                      FPS,
                      local("c6", 304),
                      16 / FPS,
                      "enterStrong",
                    )),
            ),
          }}
        />
      ))}
      <SparklingLiquid
        level={interpolate(frame, [4, 60], [-0.08, 0.07], {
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
      <Celular />
      <Bunting
        colors={FESTA}
        at={local("c6", 300)}
        from={20}
        to={-30}
        sag={66}
      />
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
      <Em y={700}>
        <div style={{ display: "flex", alignItems: "center", rotate: "-3deg" }}>
          <ScriptType
            text="Tem depósito. E tem a"
            font={MANUSCRITA}
            size={100}
            thicken={0.022}
            color={COR.tinta}
            shadow={0}
            rotate={0}
            delay={local("c6", 335)}
            duration={0.5}
          />
          <div style={{ marginLeft: m.px(20), translate: `0 ${m.px(10)}px` }}>
            <GlifoJJ largura={112} cor={COR.tinta} extrusao={0} p={[jj, jj]} />
          </div>
        </div>
      </Em>
      <Em y={790}>
        <PosterType
          enter="mask"
          delay={local("c6", 331)}
          duration={0.36}
          leading={1.3}
          lines={[{ text: "PEDE NO ZAP", size: 190 }]}
        />
      </Em>
      <Em y={yPilula - altura / 2}>
        <div
          style={{
            width: m.px(largura),
            height: m.px(altura),
            borderRadius: m.px(98),
            background: COR.tinta,
            opacity: surge > 0 ? 1 : 0,
            scale: String(1 + pulso),
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            boxShadow: `0 ${m.px(18 * nasce)}px ${m.px(40 * nasce)}px rgba(120,50,0,.35)`,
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
              scale: String(nasce),
            }}
          >
            <svg width="62%" viewBox="0 0 24 24" fill="#FFFFFF">
              <path d={WHATSAPP_PATH} />
            </svg>
          </div>
          <RollingNumber
            value={DADOS.whatsapp}
            size={104}
            font={m.theme.fonts.display}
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
