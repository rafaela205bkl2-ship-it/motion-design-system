/**
 * Cenas 14–18: mensagem pro pastor Rafael → "tá complicado" → incrível,
 * maravilhoso → engajamento → encerramento (4 horas pra 1.000 vagas + marca).
 * Tempos no relógio da VOZ (ver tempos.ts).
 */
import React from "react";
import { Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AccentedText,
  Burst,
  ChatBubble,
  ColorBloom,
  Extrude3D,
  ExtrudedText,
  ObjectEnter,
  PhoneFrame,
  RayBurst,
  RollingNumber,
  TypingDots,
  useLayout,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { Apoio, Bate, Cena, Etiqueta, FundoCreme, FundoEscuro, Letreiro, Pos } from "../comum";
import { acentos, asset, COR, EXTERNO, LETREIRO, TEXTO } from "../identidade";
import { Icone, IconeBolha } from "../marca/apps";
import { LetreiroVigilia, LogoUmadsal } from "../marca/Logo";
import { useVoz } from "../tempos";

/* ------------------------------------------------ conversa com o pastor */
const TelaConversa: React.FC<{
  readonly enviadaEm: number;
  readonly entregueEm: number;
  readonly lidaEm: number;
  readonly digitando?: [number, number];
}> = ({ enviadaEm, entregueEm, lidaEm, digitando }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { px } = useLayout();
  const ticks = t >= lidaEm ? 3 : t >= entregueEm ? 2 : 1;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#EFE6DA", fontFamily: TEXTO }}>
      <div style={{ display: "flex", alignItems: "center", gap: px(16), padding: `${px(80)}px ${px(22)}px ${px(18)}px`, background: COR.marrom, color: COR.creme }}>
        <Img src={asset("imagens/pastor-rafael.jpg")} style={{ width: px(74), height: px(74), borderRadius: "50%", objectFit: "cover", border: `${px(3)}px solid ${COR.creme}` }} />
        <div>
          <div style={{ fontWeight: 900, fontSize: px(30) }}>Pastor Rafael</div>
          <div style={{ fontSize: px(22), opacity: 0.8 }}>{t >= lidaEm ? "visto por último agora" : "online"}</div>
        </div>
        <Icone nome="phone" size={px(40)} color={COR.creme} style={{ marginLeft: "auto" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", padding: px(22), gap: px(18) }}>
        <ObjectEnter motion="pop" delay={enviadaEm} duration={0.25} style={{ alignSelf: "flex-end" }}>
          <ChatBubble
            text="Pastor, dá pra abrir mais vagas? 🙏"
            side="out"
            color="#D9FDD3"
            textColor={COR.escuro}
            size={30}
            maxWidth={420}
            font={TEXTO}
            time="00:33"
            ticks={ticks as 1 | 2 | 3}
            tickColor={EXTERNO.lido}
          />
        </ObjectEnter>
        {digitando ? (
          <ObjectEnter motion="pop" delay={digitando[0]} duration={0.2} exitAt={digitando[1]} exitTo="none" style={{ alignSelf: "flex-start" }}>
            <TypingDots size={16} background="#FFFFFF" color={COR.cobre} />
          </ObjectEnter>
        ) : null}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- 14 */
export const C14Pastor: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { px } = useLayout();
  return (
    <Cena fundo={<FundoEscuro />} camera={{ scale: 1.08, punches: [{ at: 0, scale: 1, duration: 2.6, easing: "camera" }] }}>
      <Pos y={0.14}>
        <Apoio text="manda mensagem aí pro" size={58} delay={v(42.42)} exitAt={v(43.45)} />
      </Pos>
      <Pos y={0.15} z={4}>
        <Letreiro text="PASTOR *RAFAEL*" size={150} delay={v(43.56)} />
      </Pos>
      <Pos x={0.42} y={0.57}>
        <ObjectEnter motion="rise" from="bottom" distance={900} delay={v(42.25)} duration={0.45}>
          <Extrude3D depth={26} layers={6} rotateY={[25, 10]} rotateX={[12, 4]} delay={v(42.25)} duration={1} wobble={2}>
            <PhoneFrame width={500} vibrate={[]}>
              <TelaConversa enviadaEm={v(43.3)} entregueEm={v(43.7)} lidaEm={v(99)} />
            </PhoneFrame>
          </Extrude3D>
        </ObjectEnter>
      </Pos>
      {/* chamando… */}
      <Pos x={0.8} y={0.42} z={5}>
        <Bate delay={v(43.7)} de={0.3} blurFrom={6}>
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {[0, 1, 2].map((i) => {
              const ph = ((t - v(43.7)) * 1.4 + i / 3) % 1;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    width: px(170),
                    height: px(170),
                    borderRadius: "50%",
                    border: `${px(6)}px solid ${EXTERNO.whatsapp}`,
                    scale: String(1 + ph * 1.2),
                    opacity: (1 - ph) * 0.8,
                  }}
                />
              );
            })}
            <Extrude3D depth={30} rotateY={[-40, -10]} wobble={10} wobblePeriod={0.5} delay={v(43.7)}>
              <IconeBolha nome="phone" size={px(170)} fundo={EXTERNO.whatsapp} />
            </Extrude3D>
          </div>
        </Bate>
      </Pos>
      <Pos x={0.8} y={0.53} z={5}>
        <Apoio text="chamando…" size={44} delay={v(43.9)} weight={700} />
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 15 */
export const C15Complicado: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { px } = useLayout();
  const girando = (t - v(48.5)) * 360 * 1.4;
  return (
    <Cena
      fundo={<FundoEscuro />}
      camera={{
        shakes: [
          { at: v(46.54), amount: 18, duration: 0.3 },
          { at: v(47.52), amount: 26, duration: 0.35, rotate: 3 },
        ],
        punches: [{ at: v(47.52), scale: 1.06, duration: 0.12, release: 0.5 }],
      }}
    >
      <Pos x={0.5} y={0.42}>
        <Extrude3D depth={26} layers={6} rotateY={[10, -14]} rotateX={[4, 8]} duration={4} easing="camera" wobble={2}>
          <PhoneFrame width={480}>
            <TelaConversa enviadaEm={-1} entregueEm={-1} lidaEm={v(45.1)} digitando={[v(45.35), v(46.3)]} />
          </PhoneFrame>
        </Extrude3D>
      </Pos>
      <Pos x={0.76} y={0.2} z={3}>
        <Bate delay={v(45.1)} de={2} rotate={8} exitAt={v(46.4)}>
          <Etiqueta size={42} fundo={EXTERNO.lido} cor="#fff">✓✓ visualizou</Etiqueta>
        </Bate>
      </Pos>
      <Pos x={0.27} y={0.75} z={3}>
        <Bate delay={v(46.3)} de={2} rotate={-6} exitAt={v(47.4)}>
          <Etiqueta size={40} fundo={COR.creme} cor={COR.escuro}>…e não respondeu</Etiqueta>
        </Bate>
      </Pos>
      {/* "tá complicado" duas vezes: a segunda embaralha */}
      <Pos y={0.62} z={5}>
        <Bate delay={v(46.54)} de={2.2} rotate={-3}>
          <div style={{ position: "relative" }}>
            {[2, 1].map((k) => {
              const vis = t >= v(47.52) ? 1 : 0;
              return (
                <div key={k} style={{ position: "absolute", inset: 0, translate: `${k * px(16) * vis * Math.sin(t * 40 + k)}px ${k * px(12) * vis}px`, rotate: `${k * 4 * vis}deg`, opacity: 0.5 * vis }}>
                  <ExtrudedText accents={acentos()} text="TÁ COMPLICADO" size={170} color={k === 1 ? COR.cobre : COR.ouro} sideColor={COR.escuro} depth={0} shadow={0} />
                </div>
              );
            })}
            <ExtrudedText accents={acentos()} text="TÁ COMPLICADO" size={170} color={COR.creme} sideColor={COR.cobreEscuro} depth={16} />
          </div>
        </Bate>
      </Pos>
      <Pos y={0.8} z={5}>
        <Apoio text="a gente *postar* agora" size={64} delay={v(48.22)} />
      </Pos>
      {/* botão de publicar travado */}
      <Pos y={0.89} z={5}>
        <ObjectEnter motion="pop" delay={v(48.45)} duration={0.25}>
          <div style={{ display: "flex", alignItems: "center", gap: px(18), background: COR.cobre, color: COR.creme, fontFamily: TEXTO, fontWeight: 900, fontSize: px(40), padding: `${px(16)}px ${px(40)}px`, borderRadius: px(60), scale: t > v(48.5) && t < v(48.6) ? "0.92" : "1" }}>
            <div style={{ width: px(38), height: px(38), borderRadius: "50%", border: `${px(6)}px solid ${COR.creme}55`, borderTopColor: COR.creme, rotate: `${girando}deg` }} />
            publicando…
          </div>
        </ObjectEnter>
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 16 */
export const C16Incrivel: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  return (
    <Cena
      fundo={
        <>
          <FundoCreme />
          <ColorBloom steps={[{ color: COR.escuro, at: v(51.25) }]} origin={[0.5, 0.5]} duration="base" />
        </>
      }
      camera={{
        punches: [
          { at: v(51.3), scale: 1.08, duration: 0.12, release: 0.5 },
          { at: v(52.16), scale: 1.08, duration: 0.12, release: 0.4 },
        ],
        shakes: [{ at: v(52.16), amount: 18, duration: 0.3 }],
      }}
    >
      <RayBurst rays={20} color={COR.marrom} fill={0.45} open={[v(51.3), 0.5]} spin={18} opacity={0.8} />
      <Pos y={0.42}>
        <Apoio text="não tô *reclamando* não, viu?" size={76} delay={v(49.4)} color={COR.escuro} highlight={COR.cobreEscuro} exitAt={v(51.1)} />
      </Pos>
      <Pos y={0.55}>
        <ObjectEnter motion="pop" delay={v(50.6)} duration={0.25} exitAt={v(51.1)} exitTo="none" rotate={-10}>
          <Etiqueta size={50} fundo={COR.escuro} cor={COR.creme}>viu?</Etiqueta>
        </ObjectEnter>
      </Pos>
      <Pos y={0.22}>
        <Bate delay={v(50.86)} de={1.8} rotate={-3}>
          <Etiqueta size={52} fundo={COR.escuro} cor={COR.creme}>tô achando</Etiqueta>
        </Bate>
      </Pos>
      <Pos y={0.42}>
        <Bate delay={v(51.3)} de={2.8} exitAt={v(52.08)} exitTo="none">
          <ExtrudedText accents={acentos()} text="INCRÍVEL" size={300} color={COR.cobre} sideColor="#120c0b" depth={26} />
        </Bate>
      </Pos>
      <Pos y={0.55}>
        <Bate delay={v(52.16)} de={2.8}>
          <ExtrudedText accents={acentos()} text="MARAVILHOSO" size={200} color={COR.creme} sideColor={COR.cobreEscuro} depth={22} />
        </Bate>
      </Pos>
      <Burst at={v(51.3)} count={60} origin={[0.5, 0.45]} power={2600} gravity={1800} life={2.4} colors={[COR.cobre, COR.creme, COR.ouro, COR.cremeClaro]} seed="incrivel" />
      <Burst at={v(52.16)} count={50} origin={[0.5, 0.56]} power={2400} gravity={1800} life={2} colors={[COR.cobre, COR.creme, COR.ouro]} seed="maravilhoso" shape="ring" />
    </Cena>
  );
};

/* ---------------------------------------------------------------- 17 */
export const C17Engajando: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { px } = useLayout();
  const barras = [0.28, 0.42, 0.55, 0.74, 1];
  const itens = ["post", "stories", "estratégias"];
  return (
    <Cena fundo={<FundoEscuro />} camera={{ scale: 1.1, punches: [{ at: 0, scale: 1, duration: 0.4 }] }}>
      <Pos y={0.15}>
        <Apoio text="o povo tá" size={60} delay={v(52.66)} />
      </Pos>
      <Pos y={0.23}>
        <Bate delay={v(53.0)} de={2.2}>
          <ExtrudedText accents={acentos()} text="ENGAJANDO" size={230} color={COR.cobre} sideColor="#120c0b" depth={20} />
        </Bate>
      </Pos>
      {/* gráfico subindo */}
      <Pos y={0.5}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: px(26), height: px(520) }}>
          {barras.map((h, i) => {
            const k = interpolate(t, [v(52.8) + i * 0.1, v(52.8) + i * 0.1 + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 });
            return (
              <div key={i} style={{ width: px(120), height: px(480 * h * k), background: i === barras.length - 1 ? COR.cobre : COR.marrom, borderRadius: `${px(18)}px ${px(18)}px 0 0`, boxShadow: `inset ${px(-14)}px 0 0 rgba(0,0,0,0.25)` }} />
            );
          })}
        </div>
      </Pos>
      <Pos x={0.82} y={0.36} z={3}>
        <ObjectEnter motion="rise" from="bottom" distance={400} delay={v(53.2)} duration={0.4}>
          <Extrude3D depth={40} rotateY={[-40, -12]} wobble={6} delay={v(53.2)}>
            <IconeBolha nome="arrowUp" size={px(170)} fundo={COR.cobre} cor={COR.creme} />
          </Extrude3D>
        </ObjectEnter>
      </Pos>
      <Pos x={0.2} y={0.36} z={3}>
        <ObjectEnter motion="pop" delay={v(53.1)} duration={0.3}>
          <div style={{ display: "flex", alignItems: "center", gap: px(10), background: COR.creme, borderRadius: px(60), padding: `${px(10)}px ${px(26)}px`, fontFamily: TEXTO, fontWeight: 900, fontSize: px(44), color: COR.escuro }}>
            <Icone nome="heart" size={px(48)} color={EXTERNO.alerta} />
            <RollingNumber to={18400} delay={v(53.1)} duration={1.4} size={44} color={COR.escuro} style={{ fontFamily: TEXTO, fontWeight: 900, letterSpacing: "-0.02em" }} />
          </div>
        </ObjectEnter>
      </Pos>
      {/* funcionando as estratégias */}
      <Pos y={0.82}>
        <div style={{ display: "flex", gap: px(20) }}>
          {itens.map((it, i) => (
            <ObjectEnter key={it} motion="pop" delay={v(53.9) + i * 0.22} duration={0.25}>
              <div style={{ display: "flex", alignItems: "center", gap: px(8), background: i === 2 ? COR.cobre : COR.creme, color: COR.escuro, fontFamily: TEXTO, fontWeight: 900, fontSize: px(38), padding: `${px(12)}px ${px(22)}px`, borderRadius: px(18) }}>
                <Icone nome="check" size={px(40)} color={COR.escuro} />
                {it}
              </div>
            </ObjectEnter>
          ))}
        </div>
      </Pos>
      <Pos y={0.9}>
        <Apoio text="tá funcionando as *estratégias*" size={54} delay={v(53.86)} weight={700} />
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 18 */
export const C18Final: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const { px } = useLayout();
  return (
    <Cena
      fundo={<FundoCreme />}
      camera={{
        scale: 1.12,
        punches: [
          { at: 0, scale: 1.0, duration: 0.5 },
          { at: v(57.24), scale: 1.04, duration: 0.1, release: 0.3 },
          { at: v(58.14), scale: 1.05, duration: 0.1, release: 0.3 },
          { at: v(58.88), scale: 1.08, duration: 0.1, release: 0.5 },
        ],
        shakes: [
          { at: v(57.24), amount: 20, duration: 0.3 },
          { at: v(58.14), amount: 22, duration: 0.3 },
          { at: v(58.88), amount: 34, duration: 0.45, rotate: 2 },
        ],
      }}
    >
      <Pos y={0.13}>
        <Apoio text="mas gente," size={64} delay={v(55.5)} color={COR.escuro} exitAt={v(57.1)} />
      </Pos>
      <Pos y={0.27}>
        <Bate delay={v(57.24)} de={2.6}>
          <div style={{ display: "flex", alignItems: "baseline", gap: px(24) }}>
            <ExtrudedText text="4" size={330} font={TEXTO} weight={900} tracking="0" color={COR.escuro} sideColor={COR.cobre} depth={24} />
            <ExtrudedText accents={acentos()} text="HORAS" size={200} color={COR.escuro} sideColor={COR.cobre} depth={16} />
          </div>
        </Bate>
      </Pos>
      <Pos y={0.385}>
        <Letreiro text="pra" size={100} delay={v(57.94)} color={COR.cobreEscuro} />
      </Pos>
      <Pos y={0.5}>
        <Bate delay={v(58.14)} de={2.6}>
          <div style={{ display: "flex", alignItems: "baseline", gap: px(24) }}>
            <ExtrudedText text="1.000" size={215} font={TEXTO} weight={900} tracking="-0.05em" color={COR.cobre} sideColor={COR.escuro} depth={22} />
            <ExtrudedText accents={acentos()} text="VAGAS?" size={140} color={COR.cobre} sideColor={COR.escuro} depth={14} />
          </div>
        </Bate>
      </Pos>
      <Pos y={0.4} z={4}>
        <Bate delay={v(58.88)} de={3.2} duration={0.22} rotate={-9} rotateFrom={-16}>
          <div style={{ border: `${px(14)}px solid ${EXTERNO.alerta}`, borderRadius: px(26), padding: `${px(10)}px ${px(40)}px 0`, background: `${COR.creme}D9` }}>
            <ExtrudedText accents={acentos()} text="ESGOTADAS" size={210} color={EXTERNO.alerta} sideColor="#7a1a14" depth={8} shadow={0} />
          </div>
        </Bate>
      </Pos>
      <Pos y={0.645} z={5}>
        <Bate delay={v(58.95)} de={2} rotate={4}>
          <Etiqueta size={62} fundo={COR.escuro} cor={COR.creme}>o que é isso?!</Etiqueta>
        </Bate>
      </Pos>
      {/* assinatura */}
      <Pos y={0.77} z={5}>
        <ObjectEnter motion="rise" from="bottom" distance={160} delay={v(59.1)} duration={0.4}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: px(14) }}>
            <div style={{ fontFamily: LETREIRO, fontSize: px(64), color: COR.marrom, letterSpacing: "0.3em", lineHeight: 0.95 }}><AccentedText text="VIGÍLIA" accents={acentos()} /></div>
            <LetreiroVigilia width={px(640)} />
          </div>
        </ObjectEnter>
      </Pos>
      <Pos y={0.885} z={5}>
        <ObjectEnter motion="rise" from="bottom" distance={120} delay={v(59.3)} duration={0.4}>
          <LogoUmadsal width={px(300)} color={COR.escuro} />
        </ObjectEnter>
      </Pos>
      <Burst at={v(58.88)} count={40} origin={[0.5, 0.4]} power={2200} gravity={1800} colors={[COR.cobre, COR.ouro, COR.escuro]} seed="final" />
    </Cena>
  );
};

