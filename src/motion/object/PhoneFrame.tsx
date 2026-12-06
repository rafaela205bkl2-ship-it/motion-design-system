/**
 * PhoneFrame — celular genérico (sem marca) com tela para qualquer conteúdo.
 * Moldura arredondada, ilha da câmera, reflexo e sombra. Pode tremer
 * ("vibrando") em instantes dados — útil para notificações e ligações.
 *
 * Origem: interface/celular em ref-001 (cards e celular) e pedido de
 * representar "meu celular notificando" nas produções.
 */
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

export type PhoneFrameProps = {
  readonly children?: React.ReactNode;
  /** Largura em px de design (altura = 2,05 × largura). */
  readonly width?: number;
  readonly frameColor?: string;
  readonly screenColor?: string;
  /** Intervalos [início, fim] (s) em que o aparelho vibra. */
  readonly vibrate?: [number, number][];
  readonly vibrateAmount?: number;
  readonly style?: React.CSSProperties;
};

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  width = 560,
  frameColor = "#141012",
  screenColor = "#FFFFFF",
  vibrate = [],
  vibrateAmount = 10,
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const w = m.px(width);
  const h = w * 2.05;
  const active = vibrate.some(([a, b]) => t >= a && t <= b);
  const vx = active ? (random(`ph-${frame}`) * 2 - 1) * m.px(vibrateAmount) : 0;
  const vr = active ? (random(`phr-${frame}`) * 2 - 1) * 2.2 : 0;
  const bezel = w * 0.035;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: w * 0.16,
        background: `linear-gradient(145deg, ${frameColor} 0%, #3a3236 45%, ${frameColor} 100%)`,
        padding: bezel,
        boxSizing: "border-box",
        boxShadow: `0 ${m.px(40)}px ${m.px(80)}px rgba(0,0,0,0.45), inset 0 0 0 ${m.px(3)}px rgba(255,255,255,0.12)`,
        translate: `${vx}px 0`,
        rotate: `${vr}deg`,
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: w * 0.13,
          overflow: "hidden",
          background: screenColor,
        }}
      >
        {children}
        <div
          style={{
            position: "absolute",
            top: w * 0.03,
            left: "50%",
            translate: "-50% 0",
            width: w * 0.3,
            height: w * 0.085,
            borderRadius: w,
            background: "#000",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(120deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};
