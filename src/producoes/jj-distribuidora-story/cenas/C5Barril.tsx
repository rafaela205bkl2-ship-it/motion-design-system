/**
 * "Rolê na JJ é barril dobrado!" — a cena 4 recua e vira uma peça do mosaico
 * (ref-007, 2,3–4,3 s); a câmera mergulha noutra peça e cai no mundo do barril,
 * que dobra na batida.
 */
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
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
import { COR, FPS, INICIO, MANUSCRITA } from "../marca";
import { C4Padrao } from "./C4Padrao";
import { arquivo, Em, Palco } from "./comum";

const q = (global: number) => global - INICIO.c5;
const G = 14;

/** Peças em px de design: a central tem a proporção da tela. */
const CENTRO = { x: 290, y: 515, w: 500, h: 889 };
const BARRIL = { x: 804, y: 515, w: 262, h: 466 };

/** Uma tela inteira (1080×1920) encaixada numa peça. */
const Janela: React.FC<{
  readonly peca: { x: number; y: number; w: number; h: number };
  readonly raio: number;
  readonly children: React.ReactNode;
}> = ({ peca, raio, children }) => {
  const m = useMotion();
  return (
    <div
      style={{
        position: "absolute",
        left: m.px(peca.x),
        top: m.px(peca.y),
        width: m.px(peca.w),
        height: m.px(peca.h),
        borderRadius: m.px(raio),
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: m.px(1080),
          height: m.px(1920),
          transformOrigin: "0 0",
          scale: String(peca.w / 1080),
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Peca: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly ordem: number;
  readonly src?: string;
  readonly fundo?: string;
  readonly zoom?: number;
  readonly children?: React.ReactNode;
}> = ({ x, y, w, h, ordem, src, fundo, zoom = 1, children }) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const p = overshootProgress({
    frame: Math.max(0, frame - 1 - ordem * 0.7),
    fps: FPS,
    durationInFrames: 10,
    amount: 0.05,
  });
  // nasce de trás da peça central
  const dx = (540 - x - w / 2) * (1 - p) * 0.7;
  const dy = (960 - y - h / 2) * (1 - p) * 0.7;
  return (
    <div
      style={{
        position: "absolute",
        left: m.px(x + dx),
        top: m.px(y + dy),
        width: m.px(w),
        height: m.px(h),
        borderRadius: m.px(26),
        overflow: "hidden",
        background: fundo,
        scale: String(0.5 + 0.5 * p),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {src ? (
        <Img
          src={arquivo(src)}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            scale: String(zoom * (1 + 0.002 * frame)),
          }}
        />
      ) : null}
      {children}
    </div>
  );
};

/** O mundo do barril: letra gigante, um barril na batida, outro na seguinte. */
const MundoBarril: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const cai = (quando: number) => {
    const p = progressAt(frame, FPS, (quando - 7) / FPS, 7 / FPS, (t) => t * t);
    const d = Math.max(0, frame - quando);
    const amassa = d > 0 ? Math.exp(-d / 3.4) * Math.cos(d * 1.1) : 0;
    return { p, amassa, d };
  };
  // o primeiro já está lá quando a câmera entra e sente o baque da letra
  const a = { ...cai(q(248)), p: 1 };
  const b = cai(q(260));
  const abalo = (d: number) =>
    d > 0 ? Math.exp(-d / 2.6) * Math.cos(d * 2.6) : 0;
  const treme = abalo(a.d) + 1.2 * abalo(b.d);
  // o segundo barril empurra o primeiro para o lado
  const empurra = progressAt(frame, FPS, (q(260) - 3) / FPS, 7 / FPS, "enter");
  const barril = (
    e: ReturnType<typeof cai>,
    x: number,
    y: number,
    w: number,
    giro: number,
  ) => (
    <>
      <div
        style={{
          position: "absolute",
          left: m.px(x + w * 0.1),
          top: m.px(y + w * 1.0),
          width: m.px(w * 0.8),
          height: m.px(w * 0.16),
          borderRadius: "50%",
          background: "#04302E",
          opacity: 0.65 * e.p,
          filter: `blur(${m.px(16)}px)`,
          scale: String(0.6 + 0.4 * e.p),
        }}
      />
      <Img
        src={arquivo("imagens/barril.webp")}
        style={{
          position: "absolute",
          width: m.px(w),
          left: m.px(x),
          top: m.px(y - (1 - e.p) * 1900),
          transformOrigin: "50% 95%",
          transform: `rotate(${giro + (1 - e.p) * -14 + e.amassa * 2}deg) scale(${1 + 0.07 * e.amassa}, ${1 - 0.09 * e.amassa})`,
        }}
      />
    </>
  );
  const raios = m.px(2600);
  return (
    <AbsoluteFill style={{ background: COR.turquesa, overflow: "hidden" }}>
      <AbsoluteFill
        style={{ translate: `0 ${m.px(treme * 20)}px`, scale: "1.03" }}
      >
        <Backdrop
          color={COR.turquesa}
          glows={[
            { x: 0.5, y: 0.55, size: 1500, color: "#5FD6C4", opacity: 0.8 },
          ]}
          vignette={0.22}
          grain={0.24}
        >
          <AbsoluteFill
            style={{ alignItems: "center", justifyContent: "center" }}
          >
            <Img
              src={arquivo("cordel/raios.svg")}
              style={{
                width: raios,
                height: raios,
                flexShrink: 0,
                rotate: `${frame * 0.5}deg`,
                opacity: 0.9,
              }}
            />
          </AbsoluteFill>
        </Backdrop>
        <Em y={250}>
          <PosterType
            enter="slam"
            delay={(q(248) - 3) / FPS}
            duration={0.22}
            color={COR.espuma}
            extrude={12}
            extrudeColor="#083F3C"
            leading={1}
            style={{ transform: "scaleY(1.62)", transformOrigin: "50% 0" }}
            lines={[{ text: "É BARRIL", size: 296 }]}
          />
        </Em>
        {barril(b, 395, 640, 850, 5)}
        {barril(a, 90 - 225 * empurra, 700, 900, -3 * empurra)}
        <Em y={636} style={{ left: m.px(-14) }}>
          <ScriptType
            text="dobrado!"
            font={MANUSCRITA}
            size={298}
            color={COR.amarelo}
            shadow={16}
            shadowColor="#5E1A04"
            rotate={-9}
            delay={(q(260) - 1) / FPS}
            duration={9 / FPS}
          />
        </Em>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const abre = progressAt(frame, FPS, 0, 11 / FPS, "camera");
  const entra = interpolate(frame, [q(238), q(248)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing("camera"),
  });
  if (entra >= 1) return <MundoBarril />;
  // enquadramento: peça central → mosaico → peça do barril
  const cheio = { x: 540, y: 959.5, s: 1080 / CENTRO.w };
  const meio = { x: 540, y: 960, s: 1 };
  const alvo = {
    x: BARRIL.x + BARRIL.w / 2,
    y: BARRIL.y + BARRIL.h / 2,
    s: 1920 / BARRIL.h,
  };
  const [de, ate, p] = entra > 0 ? [meio, alvo, entra] : [cheio, meio, abre];
  const s = de.s * (ate.s / de.s) ** p;
  // com o centro linear em 1/s, o ponto de chegada não escorrega
  const k = (1 / s - 1 / de.s) / (1 / ate.s - 1 / de.s);
  const cx = de.x + (ate.x - de.x) * k;
  const cy = de.y + (ate.y - de.y) * k;
  const L = 262;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: "0 0",
        transform: `translate(${m.px(540 - cx * s)}px, ${m.px(960 - cy * s)}px) scale(${s})`,
      }}
    >
      <Peca x={G} y={150} w={519} h={351} ordem={1} fundo={COR.vermelho}>
        <ScriptType
          text="Rolê"
          font={MANUSCRITA}
          size={236}
          color={COR.espuma}
          shadow={10}
          shadowColor={COR.sombra}
          rotate={-8}
          delay={2 / FPS}
          duration={8 / FPS}
        />
      </Peca>
      <Peca x={547} y={150} w={519} h={351} ordem={2} fundo={COR.creme}>
        <PosterType
          enter="mask"
          delay={5 / FPS}
          duration={0.26}
          color={COR.tinta}
          leading={1.3}
          lines={[{ text: "NA JJ", size: 222 }]}
        />
      </Peca>
      <Peca x={G} y={515} w={L} h={288} ordem={3} src="cordel/casa-1.svg" />
      <Peca x={G} y={817} w={L} h={288} ordem={2} src="cordel/casa-4.svg" />
      <Peca x={G} y={1119} w={L} h={285} ordem={4} src="cordel/casa-7.svg" />
      <Peca x={804} y={995} w={L} h={409} ordem={3} src="cordel/casa-6.svg" />
      <Peca
        x={G}
        y={1418}
        w={340}
        h={352}
        ordem={5}
        src="cordel/geometrico.svg"
      />
      <Peca x={368} y={1418} w={344} h={352} ordem={3} fundo={COR.amarelo}>
        <Img
          src={arquivo("imagens/copo.webp")}
          style={{
            position: "absolute",
            width: "118%",
            top: "-22%",
            rotate: "6deg",
          }}
        />
      </Peca>
      <Peca
        x={726}
        y={1418}
        w={340}
        h={352}
        ordem={5}
        src="cordel/casa-3.svg"
      />
      <Janela peca={BARRIL} raio={26 * (1 - entra)}>
        <MundoBarril />
      </Janela>
      <Janela peca={CENTRO} raio={34 * abre}>
        <Sequence from={INICIO.c4 - INICIO.c5}>
          <C4Padrao />
        </Sequence>
      </Janela>
    </AbsoluteFill>
  );
};

export const C5Barril: React.FC = () => (
  <Palco fundo={COR.tinta}>
    <Conteudo />
  </Palco>
);
