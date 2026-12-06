/**
 * Cenas 1–5: "Rapaz, paz no Senhor" → meia-noite e trinta e dois → Instagram →
 * notificações pipocando → VAGAS ESGOTADAS.
 * Tempos no relógio da VOZ (ver tempos.ts).
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AccentedText,
  Burst,
  Extrude3D,
  ExtrudedText,
  NotificationBadge,
  ObjectEnter,
  PhoneFrame,
  RayBurst,
  RollingNumber,
  useLayout,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { Apoio, Bate, Cena, Etiqueta, FundoCreme, FundoEscuro, Letreiro, Pos } from "../comum";
import { acentos, COR, EXTERNO, LETREIRO, TEXTO } from "../identidade";
import { Icone, IconeBolha, InstagramIcon } from "../marca/apps";
import { Avatar } from "../marca/Logo";
import { useVoz } from "../tempos";

/* ---------------------------------------------------------------- 1 */
export const C1Abertura: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  return (
    <Cena
      fundo={<FundoEscuro />}
      camera={{
        scale: 1.06,
        punches: [
          { at: v(0.98), scale: 1.0, duration: 0.3 },
          { at: v(2.6), scale: 1.08, duration: 0.25 },
        ],
        shakes: [{ at: v(1.02), amount: 26, duration: 0.35 }],
        drift: 6,
      }}
    >
      <Pos y={0.4}>
        <Bate delay={v(0.98)} de={3}>
          <ExtrudedText accents={acentos()} text="RAPAZ," size={330} color={COR.creme} sideColor={COR.cobreEscuro} depth={22} />
        </Bate>
      </Pos>
      <Pos y={0.56}>
        <Apoio text="paz no *Senhor,*" size={92} delay={v(1.64)} />
      </Pos>
      <Pos x={0.7} y={0.655}>
        <Bate delay={v(2.6)} de={2} rotate={-8} rotateFrom={-30}>
          <Etiqueta size={64} fundo={COR.cobre} cor={COR.escuro}>
            né?
          </Etiqueta>
        </Bate>
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 2 */
const Lua: React.FC<{ readonly size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M62 8 A44 44 0 1 0 92 70 A36 36 0 1 1 62 8 Z" fill={COR.ouro} />
  </svg>
);

export const C2MeiaNoite: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { px } = useLayout();
  return (
    <Cena
      fundo={<FundoCreme />}
      camera={{
        scale: 1,
        moves: [{ at: 0, duration: 3, y: -20 }],
        punches: [
          { at: v(3.3), scale: 1.04, duration: 2.6, easing: "camera" },
          { at: v(6.08), scale: 1.16, duration: 0.22 },
        ],
        shakes: [{ at: v(6.08), amount: 14, duration: 0.25 }],
      }}
    >
      <Pos y={0.2}>
        <Apoio text="me desculpe o *horário*" size={64} delay={v(3.36)} color={COR.escuro} highlight={COR.cobreEscuro} />
      </Pos>
      <Pos x={0.76} y={0.31}>
        <ObjectEnter motion="pop" delay={v(4.6)} float={14}>
          <Extrude3D depth={26} rotateY={[-50, -18]} wobble={8} delay={v(4.6)}>
            <Lua size={px(230)} />
          </Extrude3D>
        </ObjectEnter>
      </Pos>
      <Pos y={0.47}>
        <Bate delay={v(3.55)} de={1.8}>
          <Extrude3D depth={0} layers={2} rotateX={[30, 8]} rotateY={[-20, 6]} delay={v(3.55)} duration={1.6} shadow={0.6}>
            <RollingNumber
              from={0}
              to={32}
              delay={v(4.7)}
              duration={v(6.08) - v(4.7)}
              easing="enter"
              render={(txt) => (
                <ExtrudedText
                  text={`00:${txt.padStart(2, "0")}`}
                  size={320}
                  font={TEXTO}
                  weight={900}
                  tracking="-0.04em"
                  color={COR.escuro}
                  sideColor={COR.cobre}
                  depth={26}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                />
              )}
            />
          </Extrude3D>
        </Bate>
      </Pos>
      <Pos y={0.64}>
        <Letreiro text="meia-noite e *trinta e dois*" size={104} delay={v(4.64)} color={COR.escuro} highlight={COR.cobreEscuro} by="word" />
      </Pos>
      {/* "zzz" subindo */}
      {[0, 1, 2].map((i) => {
        const s = v(4.9) + i * 0.35;
        const k = interpolate(t, [s, s + 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <Pos key={i} x={0.86 + i * 0.03} y={0.24 - k * 0.08 - i * 0.03}>
            <div style={{ fontFamily: LETREIRO, fontSize: px(60 + i * 18), color: COR.marrom, opacity: Math.sin(k * Math.PI) }}>z</div>
          </Pos>
        );
      })}
    </Cena>
  );
};

/* ---------------------------------------------------------------- 3 */
const PerfilUmadsal: React.FC<{ readonly t0: number }> = ({ t0 }) => {
  const { px } = useLayout();
  const cores = [COR.marrom, COR.cobre, COR.escuro, COR.ouro, COR.cobreEscuro, COR.marrom, COR.escuro, COR.cobre, COR.ouro];
  return (
    <div style={{ padding: `${px(90)}px ${px(26)}px 0`, fontFamily: TEXTO, color: COR.escuro }}>
      <div style={{ display: "flex", alignItems: "center", gap: px(26) }}>
        <div style={{ padding: px(5), borderRadius: "50%", background: "linear-gradient(45deg,#FFDD55,#FF543E,#C837AB)" }}>
          <div style={{ padding: px(4), borderRadius: "50%", background: "#fff" }}>
            <Avatar size={px(120)} fundo={COR.creme} />
          </div>
        </div>
        <div style={{ display: "flex", gap: px(22), fontSize: px(24), textAlign: "center" }}>
          {[
            ["312", "posts"],
            ["18,4 mil", "seguidores"],
            ["201", "seguindo"],
          ].map(([a, b]) => (
            <div key={b}>
              <div style={{ fontWeight: 900, fontSize: px(30) }}>{a}</div>
              {b}
            </div>
          ))}
        </div>
      </div>
      <div style={{ fontWeight: 900, fontSize: px(30), marginTop: px(16) }}>umadsal</div>
      <div style={{ fontSize: px(24), opacity: 0.75 }}>Vigília UMADSAL • inscrições</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: px(5), marginTop: px(26) }}>
        {cores.map((c, i) => (
          <ObjectEnter key={i} motion="pop" delay={t0 + i * 0.05} duration={0.25}>
            <div
              style={{
                aspectRatio: "1",
                background: c,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: LETREIRO,
                color: COR.creme,
                fontSize: px(i === 0 ? 40 : 30),
                textAlign: "center",
                lineHeight: 0.9,
              }}
            >
              <AccentedText text={i === 0 ? "VAGAS ABERTAS" : i === 4 ? "VIGÍLIA" : i % 3 === 0 ? "UMADSAL" : ""} accents={acentos(0.9)} />
            </div>
          </ObjectEnter>
        ))}
      </div>
    </div>
  );
};

export const C3Instagram: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const { px } = useLayout();
  return (
    <Cena
      fundo={<FundoEscuro arvore={0.4} />}
      camera={{
        punches: [
          { at: v(7.16), scale: 1.06, duration: 0.25 },
          { at: v(8.6), scale: 2.6, duration: 0.55, easing: "wipe", origin: [0.5, 0.55] },
        ],
      }}
    >
      <Pos y={0.18}>
        <Apoio text="não fui olhar o *Instagram*" size={66} delay={v(6.38)} />
      </Pos>
      <Pos y={0.58}>
        <ObjectEnter motion="rise" from="bottom" distance={900} delay={v(6.3)} duration={0.5}>
          <Extrude3D depth={30} layers={6} rotateX={[25, 6]} rotateY={[18, -8]} delay={v(6.3)} duration={1.2} wobble={3} shadow={0.7}>
            <PhoneFrame width={540}>
              <PerfilUmadsal t0={v(7.7)} />
            </PhoneFrame>
          </Extrude3D>
        </ObjectEnter>
      </Pos>
      <Pos x={0.8} y={0.36} z={5}>
        <Bate delay={v(7.16)} de={0.2} blurFrom={8} rotate={12} rotateFrom={-40}>
          <Extrude3D depth={48} layers={12} rotateY={[-60, -16]} rotateX={[20, 10]} delay={v(7.16)} duration={0.7} wobble={10} wobblePeriod={2.4}>
            <InstagramIcon size={px(250)} />
          </Extrude3D>
        </Bate>
      </Pos>
      <Pos x={0.27} y={0.84} z={5}>
        <Bate delay={v(7.76)} de={2} rotate={-6}>
          <Etiqueta size={56} fundo={COR.creme} cor={COR.escuro}>
            @umadsal
          </Etiqueta>
        </Bate>
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 4 */
const COMENTARIOS = [
  ["joao.p", "QUERO MINHA VAGA!!"],
  ["mari_s", "já tô inscrita 🙌"],
  ["lucas", "cadê o link???"],
  ["bia.umadsal", "glória a Deus!"],
  ["pr.davi", "vem vigília 🔥"],
  ["ana.c", "me marca aqui"],
];

const Comentario: React.FC<{ readonly user: string; readonly text: string }> = ({ user, text }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: px(16),
        background: "#FFFFFF",
        borderRadius: px(40),
        padding: `${px(14)}px ${px(26)}px ${px(14)}px ${px(14)}px`,
        boxShadow: `0 ${px(14)}px ${px(30)}px rgba(0,0,0,0.3)`,
        fontFamily: TEXTO,
        color: COR.escuro,
        fontSize: px(34),
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ width: px(58), height: px(58), borderRadius: "50%", background: COR.cobre, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icone nome="person" size={px(40)} color={COR.creme} />
      </div>
      <b>{user}</b>
      <span style={{ fontWeight: 500 }}>{text}</span>
      <Icone nome="heart" size={px(30)} color={EXTERNO.alerta} />
    </div>
  );
};

export const C4Notificacoes: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const t = frame / fps;
  const count = Math.round(
    interpolate(t, [v(10.44), v(11.5)], [1, 99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const pulses = Array.from({ length: 10 }, (_, i) => v(10.44) + i * 0.11);
  const icones = ["heart", "comment", "bell", "heart", "send"] as const;
  return (
    <Cena
      fundo={<FundoCreme />}
      camera={{
        scale: 1.25,
        punches: [
          { at: 0, scale: 1, duration: 0.45 },
          { at: v(11.56), scale: 1.12, duration: 0.2 },
          { at: v(12.3), scale: 1.0, duration: 0.6, easing: "camera" },
        ],
        shakes: [
          { at: v(11.56), amount: 30, duration: 0.6 },
          { at: v(12.32), amount: 12, duration: 0.6, rotate: 3 },
        ],
      }}
    >
      <Pos y={0.17}>
        <Apoio text="um monte de gente *comentando*" size={60} delay={v(9.32)} color={COR.escuro} highlight={COR.cobreEscuro} exitAt={v(11.4)} />
      </Pos>
      <Pos y={0.55}>
        <ObjectEnter motion="pop" delay={0} duration={0.3}>
          <PhoneFrame width={500} vibrate={[[v(10.44), v(11.4)], [v(11.56), v(12.2)]]} screenColor={COR.creme}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Avatar size={px(260)} fundo={COR.creme} />
            </div>
          </PhoneFrame>
        </ObjectEnter>
      </Pos>
      <Pos x={0.7} y={0.31} z={4}>
        <ObjectEnter motion="pop" delay={v(10.44)} duration={0.25}>
          <NotificationBadge count={count >= 99 ? "99+" : count} size={120} pulseAt={pulses} color={EXTERNO.alerta} />
        </ObjectEnter>
      </Pos>
      {/* comentários subindo em cascata */}
      {COMENTARIOS.map(([u, txt], i) => {
        const at = v(9.42) + i * 0.16;
        const k = interpolate(t, [at, at + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <Pos key={u} x={i % 2 ? 0.62 : 0.4} y={0.62 + i * 0.045 - k * 0.42} z={3}>
            <ObjectEnter motion="pop" delay={at} duration={0.25} rotate={i % 2 ? 3 : -3} exitAt={v(11.5) + i * 0.03} exitTo="none">
              <Comentario user={u} text={txt} />
            </ObjectEnter>
          </Pos>
        );
      })}
      <Pos y={0.84} z={4}>
        <Apoio text="meu celular *notificando*" size={64} delay={v(10.3)} color={COR.escuro} highlight={COR.cobreEscuro} exitAt={v(11.45)} />
      </Pos>
      {/* pipoca de notificações */}
      <Burst
        at={v(11.56)}
        count={34}
        origin={[0.5, 0.55]}
        power={2400}
        spread={300}
        gravity={2600}
        life={1.8}
        seed="pipoca"
        render={(i) => (
          <IconeBolha nome={icones[i % icones.length]} size={px(80 + (i % 4) * 22)} fundo={i % 3 === 0 ? EXTERNO.alerta : i % 3 === 1 ? COR.cobre : COR.escuro} />
        )}
      />
      <Pos y={0.32} z={6}>
        <Bate delay={v(11.56)} de={0.3} rotate={-5}>
          <ExtrudedText accents={acentos()} text="PIPOCANDO!" size={210} color={COR.cobre} sideColor={COR.escuro} depth={18} />
        </Bate>
      </Pos>
      <Pos y={0.85} z={6}>
        <Apoio text="e não sei o quê…" size={56} delay={v(12.3)} color={COR.marrom} weight={700} />
      </Pos>
    </Cena>
  );
};

/* ---------------------------------------------------------------- 5 */
export const C5Esgotadas: React.FC<CenaProps> = ({ cena }) => {
  const v = useVoz(cena.id);
  const { px } = useLayout();
  return (
    <Cena
      fundo={<FundoEscuro arvore={0.3} />}
      camera={{
        scale: 1.4,
        punches: [
          { at: 0, scale: 1.0, duration: 0.3, easing: "enterStrong" },
          { at: v(14.5), scale: 1.07, duration: 0.12 },
          { at: v(14.62), scale: 1.0, duration: 0.6, easing: "camera" },
        ],
        shakes: [{ at: v(14.5), amount: 40, duration: 0.5, rotate: 2.5 }],
      }}
    >
      <RayBurst rays={20} color={COR.marrom} fill={0.45} open={[v(14.48), 0.5]} spin={10} opacity={0.6} />
      <Pos y={0.4}>
        <Bate delay={v(14.12)} de={2.6}>
          <ExtrudedText accents={acentos()} text="VAGAS" size={360} color={COR.creme} sideColor={COR.cobreEscuro} depth={26} />
        </Bate>
      </Pos>
      <Pos y={0.56} z={4}>
        <Bate delay={v(14.48)} de={3.2} duration={0.24} rotate={-7} rotateFrom={-14}>
          <div
            style={{
              border: `${px(14)}px solid ${COR.cobre}`,
              borderRadius: px(24),
              padding: `${px(6)}px ${px(40)}px 0`,
              background: `${COR.escuro}CC`,
            }}
          >
            <ExtrudedText accents={acentos()} text="ESGOTADAS" size={230} color={COR.cobre} sideColor="#3a2a22" depth={12} shadow={0} />
          </div>
        </Bate>
      </Pos>
      <Burst at={v(14.5)} count={46} origin={[0.5, 0.56]} power={2100} gravity={1600} colors={[COR.cobre, COR.creme, COR.ouro]} seed="esg" />
    </Cena>
  );
};
