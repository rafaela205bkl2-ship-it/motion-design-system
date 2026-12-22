/**
 * Cena única: a arte se monta no escuro, acende na virada da música (2,8 s),
 * a camisa dá um giro 360 com os textos parados e o fim repete a arte original.
 */
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  Embers,
  Garment3D,
  LightBeam,
  LightSweep,
  MotionProvider,
  ObjectEnter,
  SliceReveal,
  progressAt,
  turntableAngle,
  useMotion,
  type GarmentShape,
  type ObjectEnterProps,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import camadasJson from "../camadas.json";
import modelo from "../modelo-camisa.json";

type Camada = { x: number; y: number; w: number; h: number; cortes?: number[] };
const camadas = camadasJson.camadas as Record<string, Camada>;
const malha = modelo.malha as GarmentShape;
/** px da arte (1125 de largura) → px de design (1080). */
const K = 1080 / camadasJson.largura;

/** Marcações em segundos. */
const T = {
  logo: 0.35,
  rio: 0.95,
  promocao: 1.15,
  fimDeAno: 1.65,
  apoios: 2.2,
  virada: 2.8,
  painel: 2.95,
  preco: 3.3,
  chips: 3.75,
  giroInicio: 3.9,
  giroFim: 9.3,
  brilhoFinal: 9.6,
} as const;

const AMARELO = "#F2E53A";

const Camisa: React.FC<{ readonly asset: (f: string) => string }> = ({
  asset,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useMotion();
  const t = frame / fps;
  const textures = React.useMemo(
    () => ({
      front: asset("camisa-frente.png"),
      frontNeutral: asset("camisa-frente-neutra.jpg"),
      back: asset("camisa-costas.jpg"),
      backNeutral: asset("camisa-costas-neutra.jpg"),
      inside: asset("camisa-interior.jpg"),
    }),
    [asset],
  );
  // abertura: silhueta em contraluz chega de costas e vira de frente na virada
  const chegada = progressAt(frame, fps, 0, T.virada + 0.25, "camera");
  const giro = turntableAngle(
    progressAt(frame, fps, T.giroInicio, T.giroFim - T.giroInicio, "linear"),
  );
  const angle = t < T.giroInicio ? -170 * (1 - chegada) : giro;
  const acende = progressAt(frame, fps, T.virada - 0.08, 0.3, "enter");
  const pouso = progressAt(frame, fps, T.virada - 0.1, 0.5, "enterStrong");
  // respiração mínima, zerada no começo do giro e no fim da peça
  const flutua =
    Math.sin((t - T.giroInicio) * 1.7) *
    5 *
    interpolate(t, [T.giroInicio, 5, 9, 10.6], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  return (
    <Garment3D
      shape={malha}
      textures={textures}
      angle={angle}
      scale={0.88 + 0.12 * pouso}
      offset={[0, flutua]}
      exposure={0.4 + 0.6 * acende}
      rim={(1 - acende) * (0.55 + 0.45 * progressAt(frame, fps, 0, 0.8))}
      rimColor={AMARELO}
    />
  );
};

const Peca: React.FC<
  {
    readonly nome: string;
    readonly asset: (f: string) => string;
  } & Omit<ObjectEnterProps, "children">
> = ({ nome, asset, ...enter }) => {
  const { px } = useMotion();
  const c = camadas[nome];
  return (
    <div style={{ position: "absolute", left: px(c.x * K), top: px(c.y * K) }}>
      <ObjectEnter {...enter}>
        <Img
          src={asset(`${nome}.png`)}
          style={{ width: px(c.w * K), height: px(c.h * K), display: "block" }}
        />
      </ObjectEnter>
    </div>
  );
};

/** Reflexo que passa uma vez por cima de uma peça, recortado pela própria imagem. */
const Reflexo: React.FC<{
  readonly nome: string;
  readonly asset: (f: string) => string;
  readonly at: number;
}> = ({ nome, asset, at }) => {
  const frame = useCurrentFrame();
  const { fps, px } = useMotion();
  const c = camadas[nome];
  const p = progressAt(frame, fps, at, 0.9, "camera");
  if (p <= 0 || p >= 1) return null;
  const pos = -30 + p * 160;
  return (
    <Img
      src={asset(`${nome}.png`)}
      style={{
        position: "absolute",
        left: px(c.x * K),
        top: px(c.y * K),
        width: px(c.w * K),
        height: px(c.h * K),
        filter: "brightness(1.9)",
        maskImage: `linear-gradient(110deg, transparent ${pos - 14}%, #000 ${pos}%, transparent ${pos + 14}%)`,
      }}
    />
  );
};

const Titulo: React.FC<{
  readonly nome: string;
  readonly asset: (f: string) => string;
  readonly delay: number;
}> = ({ nome, asset, delay }) => {
  const { px } = useMotion();
  const c = camadas[nome];
  return (
    <div style={{ position: "absolute", left: px(c.x * K), top: px(c.y * K) }}>
      <SliceReveal
        src={asset(`${nome}.png`)}
        width={c.w * K}
        height={c.h * K}
        cuts={(c.cortes ?? [0, c.w]).map((x) => x / c.w)}
        delay={delay}
      />
    </div>
  );
};

const Fundo: React.FC<{ readonly asset: (f: string) => string }> = ({
  asset,
}) => {
  const frame = useCurrentFrame();
  const { fps, px } = useMotion();
  const t = frame / fps;
  const acende = progressAt(frame, fps, T.virada - 0.1, 0.45, "enter");
  const base = 0.2 + 0.2 * progressAt(frame, fps, 0, 2.4, "camera");
  const src = asset("fundo.jpg");
  // refletores do estádio ligam um de cada vez, com uma falha rápida
  const refletor = (at: number) => {
    const d = t - at;
    if (d < 0) return 0;
    return d < 0.07 ? 0.8 : d < 0.13 ? 0.25 : 1;
  };
  const cheio: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };
  const facho = (x: number, y: number, on: number) => (
    <AbsoluteFill
      style={{
        opacity: on * 0.85 * (1 - acende),
        maskImage: `radial-gradient(ellipse ${px(330)}px ${px(420)}px at ${px(x)}px ${px(y)}px, #000 15%, transparent 75%)`,
      }}
    >
      <Img src={src} style={cheio} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill
      style={{ scale: String(1.05 - 0.05 * progressAt(frame, fps, 0, 3.6)) }}
    >
      <Img
        src={src}
        style={{
          ...cheio,
          filter: `brightness(${base + (1 - base) * acende})`,
        }}
      />
      {facho(90, 800, refletor(0.12))}
      {facho(990, 790, refletor(0.5))}
    </AbsoluteFill>
  );
};

const Conteudo: React.FC<{ readonly asset: (f: string) => string }> = ({
  asset,
}) => {
  const frame = useCurrentFrame();
  const { fps, px } = useMotion();
  const t = frame / fps;
  // halo atrás da camisa: cresce quando ela está de lado e o fundo aparece mais
  const halo =
    progressAt(frame, fps, T.virada, 0.4) *
    (0.16 + 0.05 * Math.sin(t * 2.1)) *
    (1 - progressAt(frame, fps, T.giroFim, 1.2, "camera"));
  const giro = turntableAngle(
    progressAt(frame, fps, T.giroInicio, T.giroFim - T.giroInicio, "linear"),
  );
  const deLado = Math.sin((giro * Math.PI) / 180) ** 2;
  const clarao = Math.exp(-Math.max(0, t - T.virada) * 6);
  const tranco = t >= T.virada ? Math.sin((t - T.virada) * 46) * clarao * 7 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#04070B", overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `0px ${px(tranco)}px` }}>
        <Fundo asset={asset} />
        <AbsoluteFill
          style={{
            opacity: halo,
            mixBlendMode: "screen",
            background: `radial-gradient(ellipse ${px(430)}px ${px(520)}px at 50% 50%, ${AMARELO}, transparent)`,
          }}
        />
        <AbsoluteFill
          style={{
            opacity: 0.5 * deLado,
            background: `radial-gradient(ellipse ${px(400)}px ${px(560)}px at 50% 52%, #A89F3C 0%, #8C863D 40%, transparent 100%)`,
          }}
        />
        <LightBeam
          from={[0, 1378]}
          to={[1080, 451]}
          at={0.7}
          duration={1}
          opacity={0.7}
        />
        <LightBeam
          from={[1080, 451]}
          to={[0, 1378]}
          at={T.virada - 0.15}
          duration={0.8}
          thickness={10}
        />
        <Embers
          count={26}
          opacity={0.35 + 0.4 * progressAt(frame, fps, T.virada, 0.5)}
        />
        <Camisa asset={asset} />
      </AbsoluteFill>

      <Peca
        nome="logo"
        asset={asset}
        motion="pop"
        delay={T.logo}
        scaleFrom={0.8}
        overshoot={0.02}
      />
      <Peca
        nome="rio"
        asset={asset}
        motion="rise"
        from="bottom"
        distance={24}
        delay={T.rio}
      />
      <Titulo nome="promocao" asset={asset} delay={T.promocao} />
      <Titulo nome="fimdeano" asset={asset} delay={T.fimDeAno} />
      <Peca
        nome="edicao"
        asset={asset}
        motion="glide"
        from="left"
        distance={90}
        delay={T.apoios}
      />
      <Peca
        nome="oferta"
        asset={asset}
        motion="glide"
        from="right"
        distance={90}
        delay={T.apoios}
      />

      <Peca
        nome="painel"
        asset={asset}
        motion="glide"
        from="bottom"
        distance={160}
        delay={T.painel}
      />
      <Peca
        nome="produto"
        asset={asset}
        motion="glide"
        from="left"
        distance={160}
        delay={T.painel + 0.12}
      />
      <Peca
        nome="de"
        asset={asset}
        motion="rise"
        from="bottom"
        distance={30}
        delay={T.painel + 0.25}
      />
      <Peca
        nome="preco"
        asset={asset}
        motion="pop"
        delay={T.preco}
        scaleFrom={0.6}
        overshoot={0.05}
      />
      <Peca
        nome="parcela"
        asset={asset}
        motion="rise"
        from="bottom"
        distance={30}
        delay={T.preco + 0.2}
      />
      {["chip1", "chip2", "chip3", "chip4", "cta"].map((nome, i) => (
        <Peca
          key={nome}
          nome={nome}
          asset={asset}
          motion="rise"
          from="bottom"
          distance={46}
          delay={T.chips + i * 0.1}
        />
      ))}

      <Reflexo nome="promocao" asset={asset} at={T.brilhoFinal} />
      <Reflexo nome="fimdeano" asset={asset} at={T.brilhoFinal + 0.12} />
      <Reflexo nome="preco" asset={asset} at={T.brilhoFinal + 0.35} />

      <LightSweep at={T.virada} color={AMARELO} strength={0.85} />
    </AbsoluteFill>
  );
};

export const OfertaGiro360: React.FC<CenaProps> = ({ slug, tema }) => {
  const asset = React.useCallback(
    (f: string) => staticFile(`producoes/${slug}/imagens/${f}`),
    [slug],
  );
  return (
    <MotionProvider theme={tema}>
      <Conteudo asset={asset} />
    </MotionProvider>
  );
};
