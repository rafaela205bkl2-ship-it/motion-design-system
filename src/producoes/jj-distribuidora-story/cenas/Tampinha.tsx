/**
 * Fio condutor: a tampinha vive acima das cenas. Salta da garrafa (44), gira até
 * encher a tela com o JJ (70) e, no corte para o sertão, vira o sol (97–104).
 * O tempo aqui é o global.
 */
import React from "react";
import { Img, interpolate, useCurrentFrame } from "remotion";
import { progressAt, useMotion } from "../../../motion";
import { FPS } from "../marca";
import { BOCA, SALTO } from "./C1Deposito";
import { arquivo, Palco } from "./comum";

const TOTAL = 26;
/** Centro e raio do sol da cena 3, em px de design. */
export const SOL = { x: 540, y: 960, r: 392 };

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const f = frame - SALTO;
  if (f < 0 || frame > 106) return null;
  const voo = progressAt(f, FPS, 0, 24 / FPS, "enter");
  const cresce = progressAt(f, FPS, 1 / FPS, 24 / FPS, "camera");
  const vira = progressAt(frame, FPS, 96 / FPS, 8 / FPS, "camera");
  const largura = interpolate(cresce, [0, 1], [362, 1150]);
  const x =
    SOL.x + (BOCA.x - SOL.x) * (1 - voo) + Math.sin(voo * Math.PI) * 150;
  // arco: sobe acima da boca e desce para o centro
  const y =
    BOCA.y + (1010 - BOCA.y) * voo - Math.sin(Math.PI * voo ** 0.8) * 430;
  const yf = y + (SOL.y - y) * vira;
  const w = largura * (1 + 0.0011 * Math.max(0, f - 24)) * (1 - 0.12 * vira);
  const quadro = Math.min(TOTAL, f + 1);
  const borrao = f < 14 ? m.px(5) * (1 - f / 14) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: m.px(x - w / 2),
        top: m.px(yf - w / 2),
        width: m.px(w),
        rotate: `${Math.max(0, f - 26) * 0.12 + vira * 70}deg`,
        opacity: 1 - progressAt(frame, FPS, 102 / FPS, 4 / FPS, (t) => t),
        filter: `blur(${borrao}px) drop-shadow(0 ${m.px(30 * cresce)}px ${m.px(34 * cresce + 4)}px rgba(60,14,0,${0.5 * (1 - vira)}))`,
      }}
    >
      <Img
        src={arquivo(`quadros/tampa-${String(quadro).padStart(2, "0")}.webp`)}
        style={{ width: "100%", display: "block" }}
      />
    </div>
  );
};

export const Tampinha: React.FC = () => (
  <Palco>
    <Conteudo />
  </Palco>
);
