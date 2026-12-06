/**
 * CameraRig — câmera virtual da cena: zooms de impacto, tremor, deslocamento
 * e rotação, com desfoque de movimento proporcional à velocidade.
 *
 * Use em volta do conteúdo da cena. Cada evento é uma marcação em segundos,
 * o que permite sincronizar "punches" com palavras da locução.
 *
 *   <CameraRig punches={[{ at: 1.2, scale: 1.25 }]} shakes={[{ at: 1.2, amount: 24 }]}>…</CameraRig>
 *
 * Origem: "zoom através da caixa 3D como transição" (ref-001 12,1 s) e
 * pedido de zooms agressivos / transições por impacto das produções vibrantes.
 */
import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { resolveEasing, type EasingInput } from "../easing";
import { useMotion } from "../MotionProvider";

/** Zoom: em `at`, a escala vai até `scale` em `duration` (e volta em `release`, se dado). */
export type CameraPunch = {
  readonly at: number;
  readonly scale: number;
  readonly duration?: number;
  readonly easing?: EasingInput;
  /** Segundos para voltar à escala anterior; omitido = mantém. */
  readonly release?: number;
  /** Ponto de foco do zoom (0–1). */
  readonly origin?: [number, number];
};

export type CameraShake = {
  readonly at: number;
  /** Amplitude em px de design. */
  readonly amount?: number;
  readonly duration?: number;
  /** Rotação máxima em graus. */
  readonly rotate?: number;
};

/** Movimento contínuo: x/y em px de design e rotação, de `at` a `at+duration`. */
export type CameraMove = {
  readonly at: number;
  readonly duration: number;
  readonly x?: number;
  readonly y?: number;
  readonly rotate?: number;
  readonly easing?: EasingInput;
};

export type CameraRigProps = {
  readonly children: React.ReactNode;
  readonly punches?: CameraPunch[];
  readonly shakes?: CameraShake[];
  readonly moves?: CameraMove[];
  /** Escala inicial. */
  readonly scale?: number;
  /** Deriva lenta contínua ("câmera na mão"), em px de design. */
  readonly drift?: number;
  /** Desfoque de movimento (0 desliga). */
  readonly motionBlur?: number;
  readonly seed?: number;
  readonly style?: React.CSSProperties;
};

const stateAt = (
  t: number,
  base: number,
  punches: CameraPunch[],
): { s: number; ox: number; oy: number } => {
  let s = base;
  let ox = 0.5;
  let oy = 0.5;
  for (const p of punches) {
    if (t < p.at) continue;
    const dur = p.duration ?? 0.25;
    const k = resolveEasing(p.easing ?? "enterStrong")(
      Math.min(1, (t - p.at) / dur),
    );
    let target = s + (p.scale - s) * k;
    if (p.release !== undefined && t > p.at + dur) {
      const r = resolveEasing("camera")(
        Math.min(1, (t - p.at - dur) / p.release),
      );
      target = p.scale + (s - p.scale) * r;
    }
    s = target;
    if (p.origin) {
      ox = p.origin[0];
      oy = p.origin[1];
    }
  }
  return { s, ox, oy };
};

export const CameraRig: React.FC<CameraRigProps> = ({
  children,
  punches = [],
  shakes = [],
  moves = [],
  scale = 1,
  drift = 0,
  motionBlur = 1,
  seed = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const now = stateAt(t, scale, punches);
  const prev = stateAt(t - 1 / m.fps, scale, punches);

  let x = 0;
  let y = 0;
  let r = 0;
  for (const mv of moves) {
    const k = interpolate(t, [mv.at, mv.at + mv.duration], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: resolveEasing(mv.easing ?? "camera"),
    });
    x += m.px(mv.x ?? 0) * k;
    y += m.px(mv.y ?? 0) * k;
    r += (mv.rotate ?? 0) * k;
  }
  shakes.forEach((sh, i) => {
    const dur = sh.duration ?? 0.35;
    if (t < sh.at || t > sh.at + dur) return;
    const fall = 1 - (t - sh.at) / dur;
    const a = m.px(sh.amount ?? 20) * fall * fall;
    x += (random(`sx-${seed}-${i}-${frame}`) * 2 - 1) * a;
    y += (random(`sy-${seed}-${i}-${frame}`) * 2 - 1) * a;
    r += (random(`sr-${seed}-${i}-${frame}`) * 2 - 1) * (sh.rotate ?? 1.5) * fall;
  });
  if (drift > 0) {
    x += Math.sin(t * 0.9 + seed) * m.px(drift);
    y += Math.cos(t * 0.7 + seed * 2) * m.px(drift) * 0.7;
  }
  const v = Math.abs(now.s - prev.s) / Math.max(0.2, now.s);
  const blurPx = Math.min(m.px(14), v * m.px(160)) * motionBlur;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${now.s})`,
        transformOrigin: `${now.ox * 100}% ${now.oy * 100}%`,
        filter: blurPx > 0.3 ? `blur(${blurPx}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
