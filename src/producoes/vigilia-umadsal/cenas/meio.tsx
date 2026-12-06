/**
 * Cenas 6–9: WhatsApp pessoal → "Como assim? Postou de tarde" →
 * "Em quatro horas o pessoal matou" → "Eu não entendi".
 * Tempos no relógio da VOZ (ver tempos.ts).
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AccentedText,
  AnalogClock,
  ChatBubble,
  Extrude3D,
  ExtrudedText,
  NotificationBadge,
  ObjectEnter,
  RayBurst,
  TypingDots,
  useLayout,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { Apoio, Bate, Cena, Etiqueta, FundoCreme, FundoEscuro, Letreiro, Pos } from "../comum";
import { acentos, asset, COR, EXTERNO, LETREIRO, TEXTO } from "../identidade";
import { Icone, WhatsAppIcon } from "../marca/apps";
import { Avatar } from "../marca/Logo";
import { useVoz } from "../tempos";

/* ---------------------------------------------------------------- 6 */
type Msg = { at: number; text: string; sender: string; cor: string; size?: number };
const MSGS: Msg[] = [
  { at: 15.9, text: "gente, cadê o link?", sender: "Pr. Pedro de Bastião", cor: COR.cobreEscuro },
  { at: 18.4, text: "Cadê as vagas da UMADSAL?", sender: "Andrei Vilaça", cor: COR.ouro },
  { at: 19.72, text: "Já acabou?", sender: "Ronaldo", cor: "#8A4F3A" },
  { at: 20.28, text: "JÁ ACABOU??", sender: "Lorena do Valle", cor: "#8A4F3A", size: 60 },
  { at: 20.64, text: "Não vai ter mais? 😭", sender: "Arailton Nascimento", cor: COR.marrom },
];
const ENXURRADA = ["??", "e agora?", "abre mais!", "😭😭", "lista de espera?", "pfvr", "já era?", "socorro", "1 vaguinha", "🙏🙏", "COMO ASSIM", "tô chorando", "e eu??", "kkkk"];

export const C6WhatsApp: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { px } = useLayout();
  const lidas = Math.round(interpolate(t, [v(16.84), v(21.5)], [1, 248], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x }));
  // a pilha sobe a cada mensagem nova
  const chegadas = MSGS.filter((mm) => t >= v(mm.at)).length;
  const subida = MSGS.reduce((acc, mm, i) => {
    if (i < 2) return acc;
    return acc + interpolate(t, [v(mm.at), v(mm.at) + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }, 0);
  return (
    <Cena
      fundo={<FundoCreme />}
      camera={{
        scale: 1.15,
        punches: [
          { at: 0, scale: 1, duration: 0.4 },
          { at: v(20.28), scale: 1.06, duration: 0.15 },
          { at: v(20.9), scale: 1.14, duration: 0.6, easing: "camera" },
        ],
        shakes: [
          { at: v(20.28), amount: 16, duration: 0.3 },
          { at: v(20.9), amount: 10, duration: 0.7 },
        ],
      }}
    >
      <Pos y={0.16}>
        <Apoio text="gente me mandando *mensagem*" size={60} delay={v(15.64)} color={COR.escuro} highlight={COR.cobreEscuro} exitAt={v(16.75)} />
      </Pos>
      <Pos x={0.5} y={0.2} z={5}>
        <Bate delay={v(16.84)} de={0.2} blurFrom={6} rotate={-8} rotateFrom={30}>
          <div style={{ position: "relative" }}>
            <Extrude3D depth={46} layers={12} rotateY={[70, 14]} rotateX={[10, 8]} delay={v(16.84)} duration={0.7} wobble={8} wobblePeriod={2.2}>
              <WhatsAppIcon size={px(230)} />
            </Extrude3D>
            <div style={{ position: "absolute", right: px(-30), top: px(-20) }}>
              <NotificationBadge count={lidas} size={92} color={EXTERNO.alerta} pulseAt={[v(18.4), v(19.72), v(20.28), v(20.64)]} />
            </div>
          </div>
        </Bate>
      </Pos>
      <Pos x={0.5} y={0.315} z={5}>
        <Bate delay={v(17.62)} de={1.8}>
          <Etiqueta size={44} fundo={COR.escuro} cor={COR.creme}>
            WhatsApp pessoal
          </Etiqueta>
        </Bate>
      </Pos>
      {/* conversa */}
      {MSGS.map((mm, i) => {
        const slot = 0.43 + i * 0.095 - subida * 0.095 * 0.6;
        const dim = chegadas - i > 3 ? 0.35 : 1;
        return (
          <Pos key={i} x={0.08} y={slot} ancora="esquerda" z={3} style={{ opacity: dim }}>
            <ObjectEnter motion="pop" delay={v(mm.at)} duration={0.28} from="left" distance={60}>
              <ChatBubble
                text={mm.text}
                sender={mm.sender}
                senderColor={mm.cor}
                time="00:32"
                color="#FFFFFF"
                textColor={COR.escuro}
                size={mm.size ?? 50}
                font={TEXTO}
                weight={mm.size ? 900 : 500}
              />
            </ObjectEnter>
          </Pos>
        );
      })}
      <Pos x={0.08} y={0.62} ancora="esquerda" z={2}>
        <ObjectEnter motion="pop" delay={v(16.2)} duration={0.25} exitAt={v(18.3)} exitTo="none">
          <TypingDots size={22} background="#FFFFFF" color={COR.cobre} />
        </ObjectEnter>
      </Pos>
      {/* enxurrada: as mensagens se multiplicam e tomam a tela */}
      {ENXURRADA.map((txt, i) => {
        const at = v(20.9) + i * 0.045;
        const x = 0.12 + random(`wx${i}`) * 0.72;
        const y = 0.36 + random(`wy${i}`) * 0.52;
        return (
          <Pos key={txt} x={x} y={y} z={6}>
            <ObjectEnter motion="pop" delay={at} duration={0.22} rotate={(random(`wr${i}`) - 0.5) * 16}>
              <ChatBubble text={txt} side={i % 3 === 0 ? "out" : "in"} color={i % 3 === 0 ? "#D9FDD3" : "#FFFFFF"} textColor={COR.escuro} size={38 + random(`ws${i}`) * 18} font={TEXTO} weight={700} />
            </ObjectEnter>
          </Pos>
        );
      })}
    </Cena>
  );
};

/* ---------------------------------------------------------------- 7 */
const Sol: React.FC<{ readonly size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={47} y={2} width={6} height={16} rx={3} fill={COR.ouro} transform={`rotate(${i * 30} 50 50)`} />
    ))}
    <circle cx={50} cy={50} r={27} fill={COR.cobre} />
    <circle cx={50} cy={50} r={27} fill="none" stroke={COR.ouro} strokeWidth={4} />
  </svg>
);

const PostVigilia: React.FC = () => {
  const { px } = useLayout();
  return (
    <div style={{ width: px(720), background: "#FFFFFF", borderRadius: px(34), overflow: "hidden", fontFamily: TEXTO, color: COR.escuro, boxShadow: `0 ${px(40)}px ${px(80)}px rgba(0,0,0,0.45)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: px(18), padding: px(22) }}>
        <Avatar size={px(70)} fundo={COR.creme} />
        <div style={{ fontWeight: 900, fontSize: px(32) }}>umadsal</div>
        <div style={{ marginLeft: "auto", fontSize: px(26), opacity: 0.6 }}>15:00</div>
      </div>
      <div style={{ height: px(560), background: COR.escuro, position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: px(10) }}>
        <Img src={asset("imagens/arvore.png")} style={{ position: "absolute", width: "110%", bottom: "-30%", opacity: 0.5 }} />
        <div style={{ fontFamily: LETREIRO, color: COR.cobre, fontSize: px(130), lineHeight: 0.9, position: "relative" }}><AccentedText text="VIGÍLIA" accents={acentos(0.9)} /></div>
        <div style={{ fontFamily: LETREIRO, color: COR.creme, fontSize: px(70), position: "relative", lineHeight: 0.95 }}><AccentedText text="INSCRIÇÕES ABERTAS" accents={acentos()} /></div>
        <div style={{ fontWeight: 900, color: COR.escuro, background: COR.creme, padding: `${px(8)}px ${px(22)}px`, borderRadius: px(12), fontSize: px(34), position: "relative" }}>1.000 VAGAS</div>
      </div>
      <div style={{ display: "flex", gap: px(22), padding: px(22), alignItems: "center" }}>
        <Icone nome="heart" size={px(46)} color={EXTERNO.alerta} />
        <Icone nome="comment" size={px(42)} color={COR.escuro} />
        <Icone nome="send" size={px(42)} color={COR.escuro} />
        <div style={{ marginLeft: "auto", fontSize: px(26), fontWeight: 700 }}>postado de tarde</div>
      </div>
    </div>
  );
};

export const C7ComoAssim: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const { px } = useLayout();
  return (
    <Cena
      fundo={<FundoEscuro />}
      camera={{
        punches: [
          { at: v(21.76), scale: 1.1, duration: 0.15 },
          { at: v(21.95), scale: 1.0, duration: 0.5, easing: "camera" },
        ],
        shakes: [
          { at: v(21.78), amount: 34, duration: 0.45, rotate: 3 },
          { at: v(22.5), amount: 12, duration: 0.3 },
        ],
      }}
    >
      <Pos y={0.42}>
        <Bate delay={v(21.76)} de={3} exitAt={v(23.3)} exitTo="top">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <ExtrudedText accents={acentos()} text="COMO" size={330} color={COR.creme} sideColor={COR.cobreEscuro} depth={24} />
            <ExtrudedText accents={acentos()} text="ASSIM?!" size={300} color={COR.cobre} sideColor={COR.escuro} depth={24} />
          </div>
        </Bate>
      </Pos>
      <Pos y={0.66}>
        <Apoio text="gente?" size={80} delay={v(22.5)} exitAt={v(23.25)} />
      </Pos>
      {/* parte 2: postou de tarde */}
      <Pos x={0.72} y={0.3} z={1}>
        <ObjectEnter motion="rise" from="bottom" distance={500} delay={v(23.9)} duration={0.6} float={10}>
          <Extrude3D depth={30} rotateY={[-30, 10]} wobble={6} delay={v(23.9)}>
            <Sol size={px(330)} />
          </Extrude3D>
        </ObjectEnter>
      </Pos>
      <Pos y={0.16} z={3}>
        <Apoio text="a gente postou *de tarde!*" size={72} delay={v(23.5)} />
      </Pos>
      <Pos y={0.58} z={2}>
        <ObjectEnter motion="glide" from="bottom" distance={1100} delay={v(23.45)} duration={0.5}>
          <Extrude3D depth={14} layers={4} rotateX={[30, 6]} rotateZ={[-10, -3]} delay={v(23.45)} duration={0.9} shadow={0.6}>
            <PostVigilia />
          </Extrude3D>
        </ObjectEnter>
      </Pos>
      <Pos x={0.3} y={0.86} z={4}>
        <Bate delay={v(24.5)} de={2.4} rotate={-6}>
          <Etiqueta size={52}>☀ postado às 15h</Etiqueta>
        </Bate>
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 8 */
export const C8QuatroHoras: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  return (
    <Cena
      fundo={<FundoCreme />}
      camera={{
        scale: 1.3,
        punches: [
          { at: v(25.56), scale: 1.15, duration: 0.4 },
          { at: v(26.1), scale: 1.0, duration: 0.18 },
          { at: v(27.5), scale: 1.05, duration: 0.12, release: 0.4 },
        ],
        shakes: [
          { at: v(26.12), amount: 36, duration: 0.45, rotate: 2 },
          { at: v(27.5), amount: 22, duration: 0.35 },
        ],
      }}
    >
      <RayBurst rays={16} color={COR.cremeClaro} fill={0.5} open={[v(26.1), 0.4]} spin={-14} opacity={0.6} />
      <Pos y={0.14}>
        <Letreiro text="em" size={110} delay={v(25.56)} color={COR.marrom} />
      </Pos>
      <Pos x={0.34} y={0.43}>
        <Bate delay={v(26.1)} de={3.4} duration={0.26}>
          <ExtrudedText text="4" size={1000} color={COR.escuro} sideColor={COR.cobre} depth={46} font={TEXTO} weight={900} tracking="0" lineHeight={0.82} />
        </Bate>
      </Pos>
      <Pos x={0.72} y={0.5} z={2}>
        <ObjectEnter motion="pop" delay={v(26.25)} duration={0.35}>
          <Extrude3D depth={60} layers={12} rotateY={[-50, -18]} rotateX={[10, 6]} delay={v(26.25)} duration={0.8} wobble={5}>
            <AnalogClock size={430} from={15} to={19} delay={v(26.4)} duration={v(27.5) - v(26.4)} easing="camera" arc faceColor={COR.creme} rimColor={COR.escuro} handColor={COR.escuro} accentColor={COR.cobre} arcColor={COR.cobre} />
          </Extrude3D>
        </ObjectEnter>
      </Pos>
      <Pos y={0.71}>
        <Bate delay={v(26.54)} de={2}>
          <ExtrudedText accents={acentos()} text="HORAS" size={250} color={COR.cobre} sideColor={COR.escuro} depth={18} />
        </Bate>
      </Pos>
      <Pos y={0.84}>
        <Apoio text="o pessoal *matou*" size={74} delay={v(26.94)} color={COR.escuro} highlight={COR.cobreEscuro} />
      </Pos>
      <Pos x={0.74} y={0.33} z={4}>
        <Bate delay={v(27.5)} de={2.6} rotate={10}>
          <Etiqueta size={58} fundo={EXTERNO.alerta} cor="#fff">
            esgotou!
          </Etiqueta>
        </Bate>
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 9 */
export const C9NaoEntendi: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const zoom = interpolate(t, [0, v(28.26), v(28.4), v(29.7)], [1.35, 1.35, 1.08, 1.0], { extrapolateRight: "clamp" });
  return (
    <Cena
      fundo={<FundoEscuro arvore={0} />}
      camera={{ shakes: [{ at: v(28.26), amount: 22, duration: 0.3 }] }}
    >
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={asset("imagens/img5350.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%", scale: String(zoom), filter: "sepia(0.35) contrast(1.05)" }}
        />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 50%, ${COR.escuro} 92%)` }} />
      </AbsoluteFill>
      {[
        [0.18, 0.22, 28.4, -14, 230],
        [0.82, 0.3, 28.55, 12, 300],
        [0.75, 0.12, 28.7, -6, 170],
        [0.12, 0.5, 28.85, 18, 200],
      ].map(([x, y, at, r, s], i) => (
        <Pos key={i} x={x} y={y}>
          <Bate delay={v(at)} de={0.2} rotate={r}>
            <ExtrudedText accents={acentos()} text="?" size={s} color={COR.cobre} sideColor={COR.escuro} depth={16} />
          </Bate>
        </Pos>
      ))}
      <Pos y={0.8}>
        <Letreiro text="EU NÃO *ENTENDI*" size={170} delay={v(28.26)} />
      </Pos>
    </Cena>
  );
};
