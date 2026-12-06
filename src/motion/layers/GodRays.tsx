/**
 * GodRays — luz volumetrica cinematografica ("luz divina" entrando por cima).
 *
 * Poucos feixes largos e muito suaves (gradiente + desfoque), que balançam
 * devagar e "respiram" em ritmos diferentes, com uma fonte de luz estourada,
 * um risco anamórfico horizontal e poeira flutuando dentro da luz.
 * É a versão filme do RayBurst: o RayBurst é chapado e gráfico, o GodRays é atmosférico.
 *
 * Origem: pedido de troca dos raios finos da cena "Meu Deus do céu" (Vigília UMADSAL)
 * por algo "mais cinematográfico".
 */
import React, { useId } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { useLayout } from "../../lib/layout";
import { progressAt, useMotion } from "../MotionProvider";

export type GodRaysProps = {
  /** Número de feixes. */
  readonly beams?: number;
  readonly color?: string;
  /** Ponto de origem em fração do quadro (pode ficar fora: y < 0). */
  readonly origin?: [number, number];
  /** Abertura total do leque, em graus. */
  readonly spread?: number;
  /** Largura média de cada feixe, em graus. */
  readonly beamWidth?: number;
  /** Intensidade geral (0–1). */
  readonly intensity?: number;
  /** Entrada da luz: [início, duração] em segundos. */
  readonly reveal?: [number, number];
  /** Momentos em que a luz "estoura" (segundos). */
  readonly flares?: readonly number[];
  /** Quantidade de partículas de poeira na luz. */
  readonly dust?: number;
  /** Risco anamórfico na fonte de luz. */
  readonly streak?: boolean;
  /** Desfoque dos feixes em px de design (menor = feixes mais definidos). */
  readonly softness?: number;
  /** Névoa difusa por trás dos feixes (0–1). */
  readonly ambient?: number;
  readonly seed?: string;
};

export const GodRays: React.FC<GodRaysProps> = ({
  beams = 6,
  color,
  origin = [0.5, -0.08],
  spread = 70,
  beamWidth = 9,
  intensity = 0.6,
  reveal = [0, 0.8],
  flares = [],
  dust = 40,
  streak = true,
  softness = 18,
  ambient = 0.35,
  seed = "godrays",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const { width: W, height: H } = useLayout();
  const id = useId().replace(/:/g, "");
  const t = frame / m.fps;
  const c = color ?? m.palette.surface;
  const on = progressAt(frame, m.fps, reveal[0], m.dur(reveal[1]), "enterSoft");
  const flare = flares.reduce((acc, at) => {
    const k = t - at;
    return k >= 0 ? Math.max(acc, Math.exp(-k * 3.2)) : acc;
  }, 0);
  const ox = origin[0] * W;
  const oy = origin[1] * H;
  const len = Math.hypot(W, H) * 1.3;

  const feixes = Array.from({ length: beams }, (_, i) => {
    const r = (k: string) => random(`${seed}-${i}-${k}`);
    const base = -spread / 2 + (spread * (i + 0.5)) / beams + (r("j") - 0.5) * (spread / beams) * 0.6;
    const sway = Math.sin(t * (0.25 + r("s") * 0.3) + r("p") * 6.28) * 2.2;
    const ang = ((base + sway + 90) * Math.PI) / 180; // 90° = para baixo
    const half = ((beamWidth * (0.6 + r("w") * 0.9)) / 2) * (Math.PI / 180);
    const breathe = 0.55 + 0.45 * Math.sin(t * (0.6 + r("b") * 0.9) + r("q") * 6.28);
    const a = Math.min(1, (0.45 + r("a") * 0.55) * breathe);
    const p1 = [ox + Math.cos(ang - half) * len, oy + Math.sin(ang - half) * len];
    const p2 = [ox + Math.cos(ang + half) * len, oy + Math.sin(ang + half) * len];
    return { pts: `${ox},${oy} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`, a };
  });

  const particulas = Array.from({ length: dust }, (_, i) => {
    const r = (k: string) => random(`${seed}-d${i}-${k}`);
    const x = (r("x") * W + Math.sin(t * (0.3 + r("v") * 0.4) + r("f") * 6.28) * m.px(40)) % W;
    const y = ((r("y") * H - t * m.px(18 + r("u") * 30)) % H + H) % H;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (1 + r("t") * 2) + r("g") * 6.28));
    // a poeira só "acende" perto do centro do leque
    const dx = (x - ox) / W;
    const near = Math.exp(-(dx * dx) / 0.08);
    return { x, y, s: m.px(2 + r("s") * 5), a: tw * near * (0.35 + r("a") * 0.65), blur: r("b") > 0.7 };
  });

  const total = on * intensity * (1 + flare * 0.8);

  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={ox} cy={oy} r={len * 0.85}>
            <stop offset="0" stopColor={c} stopOpacity={1} />
            <stop offset="0.45" stopColor={c} stopOpacity={0.7} />
            <stop offset="1" stopColor={c} stopOpacity={0} />
          </radialGradient>
          <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={m.px(softness)} />
          </filter>
          <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={m.px(60)} />
          </filter>
        </defs>
        {/* ambiente: um leque largo bem difuso por trás dos feixes */}
        <g filter={`url(#${id}s)`} opacity={total * ambient}>
          <polygon
            points={`${ox},${oy} ${ox + Math.cos(((90 - spread * 0.55) * Math.PI) / 180) * len},${oy + Math.sin(((90 - spread * 0.55) * Math.PI) / 180) * len} ${ox + Math.cos(((90 + spread * 0.55) * Math.PI) / 180) * len},${oy + Math.sin(((90 + spread * 0.55) * Math.PI) / 180) * len}`}
            fill={`url(#${id}g)`}
          />
        </g>
        <g filter={`url(#${id}b)`} opacity={total}>
          {feixes.map((f, i) => (
            <polygon key={i} points={f.pts} fill={`url(#${id}g)`} opacity={f.a} />
          ))}
        </g>
      </svg>
      {/* fonte estourada + risco anamórfico */}
      <div
        style={{
          position: "absolute",
          left: ox,
          top: Math.max(oy, -m.px(20)),
          width: m.px(900),
          height: m.px(900),
          translate: "-50% -50%",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${c} 0%, ${c}88 18%, transparent 62%)`,
          opacity: total * 0.9,
        }}
      />
      {streak ? (
        <div
          style={{
            position: "absolute",
            left: ox,
            top: Math.max(oy, 0) + m.px(30),
            width: W * 1.6,
            height: m.px(10 + flare * 10),
            translate: "-50% -50%",
            borderRadius: "50%",
            background: `radial-gradient(ellipse at center, ${c} 0%, ${c}66 30%, transparent 70%)`,
            filter: `blur(${m.px(3)}px)`,
            opacity: total * (0.45 + flare * 0.55),
          }}
        />
      ) : null}
      {particulas.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: p.s,
            height: p.s,
            borderRadius: "50%",
            background: c,
            opacity: p.a * on,
            filter: p.blur ? `blur(${m.px(2)}px)` : undefined,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
