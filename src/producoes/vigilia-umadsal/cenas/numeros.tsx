/**
 * Cenas 10–13: MIL VAGAS → "o que é isso, galera?" → MEU DEUS DO CÉU →
 * "E vai botar mais gente ali? Como?".
 * Tempos no relógio da VOZ (ver tempos.ts).
 */
import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Backdrop,
  Burst,
  GodRays,
  Extrude3D,
  ExtrudedText,
  ObjectEnter,
  RayBurst,
  RollingNumber,
  UnitGrid,
  useLayout,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { Apoio, Bate, CartaoVideo, Cena, Etiqueta, FundoCreme, FundoEscuro, Letreiro, Pos } from "../comum";
import { acentos, asset, COR, EXTERNO, LETREIRO, TEXTO } from "../identidade";
import { Icone } from "../marca/apps";
import { useVoz } from "../tempos";

/** Silhueta de pessoa (Material Icons "person", Apache 2.0) para a grade de vagas. */
const PESSOA =
  "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z";

const Ingresso: React.FC = () => {
  const { px } = useLayout();
  return (
    <div
      style={{
        background: COR.creme,
        color: COR.escuro,
        fontFamily: LETREIRO,
        fontSize: px(34),
        padding: `${px(10)}px ${px(22)}px`,
        borderRadius: px(10),
        borderLeft: `${px(8)}px dashed ${COR.cobre}`,
        boxShadow: `0 ${px(8)}px ${px(18)}px rgba(0,0,0,0.35)`,
        whiteSpace: "nowrap",
      }}
    >
      VAGA
    </div>
  );
};

/* ---------------------------------------------------------------- 10 */
export const C10MilVagas: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  return (
    <Cena
      fundo={<FundoEscuro />}
      camera={{
        scale: 1.2,
        punches: [
          { at: v(29.8), scale: 1.0, duration: v(30.94) - v(29.8), easing: "camera" },
          { at: v(30.94), scale: 1.08, duration: 0.1, release: 0.5 },
          { at: v(31.56), scale: 1.05, duration: 0.1, release: 0.4 },
        ],
        shakes: [
          { at: v(30.94), amount: 44, duration: 0.55, rotate: 2.5 },
          { at: v(31.56), amount: 26, duration: 0.4 },
        ],
      }}
    >
      <RayBurst rays={22} color={COR.marrom} fill={0.42} open={[v(30.94), 0.45]} spin={16} opacity={0.75} />
      <Pos y={0.27}>
        <Extrude3D depth={0} layers={2} rotateX={[35, 6]} rotateY={[-12, 4]} delay={v(29.8)} duration={1.4} wobble={3} shadow={0}>
          <RollingNumber
            to={1000}
            delay={v(29.8)}
            duration={v(30.94) - v(29.8)}
            easing="enter"
            render={(txt, p) => (
              <ExtrudedText
                text={txt}
                size={300 + p * 60}
                font={TEXTO}
                weight={900}
                tracking="-0.05em"
                color={COR.creme}
                sideColor={COR.cobre}
                depth={10 + p * 30}
                style={{ fontVariantNumeric: "tabular-nums" }}
              />
            )}
          />
        </Extrude3D>
      </Pos>
      <Pos y={0.44}>
        <Bate delay={v(31.56)} de={2.6}>
          <ExtrudedText accents={acentos()} text="VAGAS!" size={300} color={COR.cobre} sideColor={COR.escuro} depth={20} />
        </Bate>
      </Pos>
      <Pos y={0.7}>
        <ObjectEnter motion="pop" delay={v(29.75)} duration={0.3}>
          <UnitGrid count={1000} columns={40} width={900} gap={0.12} fill={[v(29.8), v(30.94) - v(29.8)]} shape={PESSOA} colorOn={COR.cobre} colorOff="#3a2b25" pop={0.8} />
        </ObjectEnter>
      </Pos>
      <Pos y={0.7} z={4}>
        <Bate delay={v(32.4)} de={2.4} rotate={-8}>
          <Etiqueta size={84} fundo={EXTERNO.alerta} cor="#fff">
            lotado
          </Etiqueta>
        </Bate>
      </Pos>
      <Burst at={v(30.94)} count={30} origin={[0.5, 0.3]} power={2300} gravity={2000} life={2} seed="ingressos" render={() => <Ingresso />} />
    </Cena>
  );
};

/* ---------------------------------------------------------------- 11 */
export const C11Galera: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  return (
    <Cena
      fundo={<FundoCreme />}
      camera={{
        moves: [{ at: 0, duration: 3.2, y: -30, rotate: 1 }],
        punches: [{ at: v(36.32), scale: 1.06, duration: 0.15, release: 0.4 }],
        shakes: [{ at: v(36.32), amount: 14, duration: 0.3 }],
      }}
    >
      <Pos y={0.14} z={5}>
        <Apoio text="e o *povo* já…" size={74} delay={v(33.82)} color={COR.escuro} highlight={COR.cobreEscuro} exitAt={v(35.5)} />
      </Pos>
      <Pos x={0.3} y={0.44}>
        <ObjectEnter motion="glide" from="left" distance={900} delay={v(33.7)} duration={0.4} rotateFrom={-20} rotate={-7} float={8}>
          <CartaoVideo src="videos/galera-joga.mp4" w={470} h={760} />
        </ObjectEnter>
      </Pos>
      <Pos x={0.72} y={0.47}>
        <ObjectEnter motion="glide" from="right" distance={900} delay={v(34.8)} duration={0.4} rotateFrom={20} rotate={6} float={8}>
          <CartaoVideo src="videos/danca-paleto.mp4" w={470} h={760} />
        </ObjectEnter>
      </Pos>
      <Pos x={0.5} y={0.52} z={2}>
        <ObjectEnter motion="glide" from="bottom" distance={1200} delay={v(35.55)} duration={0.4} rotateFrom={8} rotate={-2}>
          <CartaoVideo src="videos/cabelo.mp4" w={520} h={820} borda={COR.cobre} />
        </ObjectEnter>
      </Pos>
      <Pos y={0.8} z={5}>
        <Letreiro text="o que é isso?" size={120} delay={v(35.58)} color={COR.escuro} />
      </Pos>
      <Pos y={0.875} z={6}>
        <Bate delay={v(36.32)} de={2.4} rotate={-4}>
          <ExtrudedText accents={acentos()} text="A GALERA…" size={170} color={COR.cobre} sideColor={COR.escuro} depth={16} />
        </Bate>
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 12 */
export const C12MeuDeus: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const palavras: [string, number, number, string, number][] = [
    ["MEU", 36.92, 250, COR.creme, 0.27],
    ["DEUS", 37.12, 380, COR.cobre, 0.43],
    ["DO", 37.58, 200, COR.creme, 0.58],
    ["CÉU!", 37.8, 400, COR.creme, 0.74],
  ];
  return (
    <Cena
      fundo={
        <Backdrop color={COR.escuro} glows={[]} vignette={0.55} grain={0.22}>
          <Video
            src={asset("videos/mao-pra-cima.mp4")}
            muted
            objectFit="cover"
            trimBefore={60}
            style={{ width: "100%", height: "100%", filter: "sepia(0.85) saturate(0.7) brightness(0.55) contrast(1.1)" }}
          />
          <GodRays color={COR.cremeClaro} origin={[0.7, -0.04]} spread={58} beams={6} beamWidth={7} intensity={1} softness={14} ambient={0.25} reveal={[v(36.85), 0.9]} flares={[v(37.12), v(37.8)]} dust={55} seed="meu-deus" />
          {/* gradação de filme: sombras quentes nas bordas (a vinheta e o grão vêm do Backdrop) */}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 55% 35%, transparent 40%, ${COR.escuro}e6 100%)` }} />
        </Backdrop>
      }
      camera={{
        scale: 1.7,
        punches: [
          { at: v(36.85), scale: 1.0, duration: 0.22, easing: "enterStrong" },
          { at: v(37.12), scale: 1.06, duration: 0.1 },
          { at: v(37.58), scale: 1.1, duration: 0.1 },
          { at: v(37.8), scale: 1.2, duration: 0.12 },
          { at: v(38.2), scale: 1.12, duration: 0.5, easing: "camera" },
        ],
        moves: [{ at: v(36.85), duration: 1.6, rotate: -4 }],
        shakes: [
          { at: v(36.92), amount: 40, duration: 0.4, rotate: 3 },
          { at: v(37.8), amount: 46, duration: 0.6, rotate: 4 },
        ],
      }}
    >
      {palavras.map(([w, at, size, cor, y], i) => (
        <Pos key={w} y={y} x={i % 2 ? 0.54 : 0.46}>
          <Bate delay={v(at)} de={3} duration={0.2} rotate={i % 2 ? 4 : -4}>
            <ExtrudedText accents={acentos()} text={w} size={size} color={cor} sideColor={i === 1 ? COR.escuro : COR.cobreEscuro} depth={26} />
          </Bate>
        </Pos>
      ))}
      <Burst at={v(37.8)} count={40} origin={[0.5, 0.74]} power={2400} colors={[COR.cobre, COR.creme, COR.ouro]} seed="ceu" />
    </Cena>
  );
};

/* ---------------------------------------------------------------- 13 */
export const C13MaisGente: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { px } = useLayout();
  const tentativas = [39.66, 39.95, 40.25];
  // a grade "estufa" a cada tentativa de colocar mais gente
  const estufa = tentativas.reduce((acc, at) => {
    const k = t - v(at) - 0.28;
    return k > 0 && k < 0.5 ? acc + Math.sin((k / 0.5) * Math.PI) * Math.exp(-k * 4) * 0.08 : acc;
  }, 0);
  const estoura = interpolate(t, [v(40.96), v(41.2)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Cena
      fundo={<FundoCreme />}
      camera={{
        punches: [{ at: v(40.96), scale: 1.12, duration: 0.12, release: 0.6 }],
        shakes: [{ at: v(40.96), amount: 42, duration: 0.6, rotate: 3 }],
      }}
    >
      <Pos y={0.15}>
        <Apoio text="e vai botar *mais gente* ali?" size={70} delay={v(38.88)} color={COR.escuro} highlight={COR.cobreEscuro} exitAt={v(40.85)} />
      </Pos>
      <Pos y={0.52}>
        <div style={{ scale: `${1 + estufa + estoura * 0.06} ${1 + estufa * 0.6 + estoura * 0.06}`, padding: px(30), background: COR.escuro, borderRadius: px(40), boxShadow: `0 ${px(40)}px ${px(80)}px rgba(0,0,0,0.35)` }}>
          <UnitGrid count={1000} columns={40} width={860} gap={0.12} fill={[-1, 0.01]} shape={PESSOA} colorOn={COR.cobre} colorOff={COR.marrom} pop={0} />
        </div>
      </Pos>
      <Pos y={0.33}>
        <Etiqueta size={46} fundo={COR.escuro} cor={COR.creme}>1.000 / 1.000</Etiqueta>
      </Pos>
      {/* pessoinhas tentando entrar e quicando de volta */}
      {tentativas.map((at, i) => {
        const lado = i % 2 ? 1 : -1;
        const k = t - v(at);
        const ida = interpolate(k, [0, 0.28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const volta = interpolate(k, [0.28, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const x = 0.5 + lado * (0.55 - ida * 0.12 + volta * 0.5);
        const y = 0.5 + i * 0.06 - Math.sin(volta * Math.PI) * 0.12;
        return (
          <Pos key={i} x={x} y={y} z={4} style={{ rotate: `${volta * lado * 540}deg` }}>
            <Icone nome="person" size={px(170)} color={i === 1 ? COR.ouro : COR.cobreEscuro} />
          </Pos>
        );
      })}
      <Pos y={0.82} z={5}>
        <Bate delay={v(40.96)} de={3} rotate={-5}>
          <ExtrudedText accents={acentos()} text="COMO?" size={340} color={COR.escuro} sideColor={COR.cobre} depth={28} />
        </Bate>
      </Pos>
      <Burst at={v(40.96)} count={26} origin={[0.5, 0.52]} power={2600} gravity={2400} seed="estouro" colors={[COR.cobre, COR.ouro, COR.escuro]} shape="dot" />
    </Cena>
  );
};
