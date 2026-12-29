/**
 * Letreiro mecânico (split-flap): cada placa vira várias vezes e trava no
 * caractere final, em cascata. Observado no vídeo de referência de aeroporto
 * (0,0–0,5 s: os dígitos giram e travam). Espaços viram vãos sem placa.
 */
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { useMotion } from "../MotionProvider";

const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export type SplitFlapProps = {
  readonly text: string;
  /** Início do giro, em segundos. */
  readonly delay?: number;
  /** Tempo até a ÚLTIMA placa travar, em segundos. */
  readonly duration?: number;
  /** Intervalo entre o travamento de placas vizinhas, em segundos. */
  readonly stagger?: number;
  /** Tempo de cada virada, em segundos. */
  readonly flip?: number;
  /** Altura da placa, em px de design (a largura é 0,77 da altura). */
  readonly size?: number;
  /** Vão entre placas e largura do espaço, em px de design. */
  readonly gap?: number;
  readonly space?: number;
  readonly tileColor?: string;
  readonly color?: string;
  readonly fontFamily?: string;
  readonly fontWeight?: number;
  /** Tranco ao travar (0 = nenhum). */
  readonly intensity?: number;
  readonly speed?: number;
  readonly seed?: string;
};

export const SplitFlap: React.FC<SplitFlapProps> = ({
  text,
  delay = 0,
  duration = 1.2,
  stagger = 0.05,
  flip = 0.1,
  size = 130,
  gap = 6,
  space = 60,
  tileColor = "#17181A",
  color = "#F4F5F7",
  fontFamily,
  fontWeight = 700,
  intensity = 1,
  speed = 1,
  seed = "flap",
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps;
  const chars = [...text];
  const h = m.px(size);
  const w = h * 0.77;
  const per = m.dur(flip, speed);

  const half = (c: string, side: "top" | "bottom", scaleY = 1, shade = 0) => (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: w,
        height: h / 2,
        top: side === "top" ? 0 : h / 2,
        overflow: "hidden",
        background: tileColor,
        borderRadius:
          side === "top"
            ? `${h * 0.07}px ${h * 0.07}px 0 0`
            : `0 0 ${h * 0.07}px ${h * 0.07}px`,
        transform: `scaleY(${scaleY})`,
        transformOrigin: side === "top" ? "50% 100%" : "50% 0%",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: side === "top" ? 0 : -h / 2,
          width: w,
          height: h,
          lineHeight: `${h}px`,
          textAlign: "center",
          fontFamily: fontFamily ?? m.theme.fonts.body,
          fontWeight,
          fontSize: h * 0.84,
          color,
        }}
      >
        {c}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            side === "top"
              ? "linear-gradient(rgba(255,255,255,0.10), rgba(255,255,255,0))"
              : "linear-gradient(rgba(0,0,0,0.28), rgba(0,0,0,0))",
        }}
      />
      {shade > 0 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#000",
            opacity: shade,
          }}
        />
      ) : null}
    </div>
  );

  return (
    <div style={{ display: "flex", gap: m.px(gap), height: h }}>
      {chars.map((c, i) => {
        if (c === " ")
          return <div key={i} style={{ width: m.px(space), flexShrink: 0 }} />;
        const land =
          delay +
          Math.max(
            per,
            m.dur(duration, speed) -
              (chars.length - 1 - i) * m.stag(stagger, speed),
          );
        // viradas contadas de trás para a frente: 0 = caractere final
        const charAt = (k: number) =>
          k <= 0
            ? c
            : CHARSET[Math.floor(random(`${seed}-${i}-${k}`) * CHARSET.length)];
        const left = Math.max(0, (land - Math.max(t, delay)) / per);
        const k = Math.ceil(left - 1e-6);
        const p = k === 0 ? 1 : 1 - (left - (k - 1)); // progresso da virada atual
        const cur = charAt(k);
        const next = charAt(k - 1);
        const since = t - land;
        const jolt =
          since >= 0 && since < 0.2
            ? Math.cos(since * 60) *
              Math.exp(-since * 22) *
              h *
              0.035 *
              intensity
            : 0;
        return (
          <div
            key={i}
            style={{
              position: "relative",
              width: w,
              height: h,
              flexShrink: 0,
              translate: `0 ${jolt}px`,
              borderRadius: h * 0.07,
              boxShadow: `0 ${h * 0.02}px ${h * 0.04}px rgba(0,0,0,0.45)`,
            }}
          >
            {half(k === 0 ? c : next, "top")}
            {half(k === 0 ? c : cur, "bottom")}
            {k > 0 && p < 0.5
              ? half(cur, "top", Math.cos(p * Math.PI), p * 0.7)
              : null}
            {k > 0 && p >= 0.5
              ? half(next, "bottom", -Math.cos(p * Math.PI), (1 - p) * 0.7)
              : null}
            <div
              style={{
                position: "absolute",
                top: h * 0.492,
                width: w,
                height: h * 0.016,
                background: "#000",
              }}
            />
            {[-0.02, 0.96].map((x) => (
              <div
                key={x}
                style={{
                  position: "absolute",
                  left: w * x,
                  top: h * 0.4,
                  width: w * 0.06,
                  height: h * 0.2,
                  borderRadius: h * 0.01,
                  background: "linear-gradient(90deg,#6b6d70,#2a2b2d)",
                }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};
