/**
 * Logotipo UMADSAL (vetor oficial) e letreiro da vigília (PNG oficial em cobre).
 * As formas não são alteradas; só cor, escala e movimento.
 */
import React from "react";
import { Img } from "remotion";
import { asset, COR } from "../identidade";
import {
  LETREIRO,
  LETREIRO_VIEWBOX,
  LOGO_VIEWBOX,
  SIMBOLO_ARCO,
  SIMBOLO_DISCO,
  SIMBOLO_VIEWBOX,
} from "./logoPaths";

/** Símbolo (disco com as três figuras + arco). `arco` = 0–1 desenha o arco. */
export const Simbolo: React.FC<{
  readonly size: number;
  readonly color?: string;
  readonly arco?: number;
  readonly semArco?: boolean;
}> = ({ size, color = COR.escuro, arco = 1, semArco = false }) => {
  const [, , w, h] = SIMBOLO_VIEWBOX.split(" ").map(Number);
  return (
    <svg width={size} height={(size * h) / w} viewBox={SIMBOLO_VIEWBOX} style={{ overflow: "visible" }}>
      <path d={SIMBOLO_DISCO} fill={color} />
      {semArco ? null : (
        <g style={{ clipPath: `inset(${(1 - arco) * 100}% 0 0 0)` }}>
          <path d={SIMBOLO_ARCO} fill={color} />
        </g>
      )}
    </svg>
  );
};

/** Disco do símbolo isolado (avatar), com fundo circular opcional. */
export const Avatar: React.FC<{
  readonly size: number;
  readonly fundo?: string;
  readonly cor?: string;
}> = ({ size, fundo = COR.creme, cor = COR.escuro }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: fundo,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      flexShrink: 0,
    }}
  >
    <svg width={size * 0.86} height={size * 0.86} viewBox="103 430 214 216">
      <path d={SIMBOLO_DISCO} fill={cor} />
    </svg>
  </div>
);

/** Logo completo (símbolo + "Umadsal"). */
export const LogoUmadsal: React.FC<{
  readonly width: number;
  readonly color?: string;
}> = ({ width, color = COR.escuro }) => {
  const [, , w, h] = LOGO_VIEWBOX.split(" ").map(Number);
  return (
    <svg width={width} height={(width * h) / w} viewBox={LOGO_VIEWBOX}>
      <path d={SIMBOLO_DISCO} fill={color} />
      <path d={SIMBOLO_ARCO} fill={color} />
      {LETREIRO.map((d, i) => (
        <path key={i} d={d} fill={color} />
      ))}
    </svg>
  );
};

/** Só a palavra "Umadsal" do logo oficial. */
export const PalavraUmadsal: React.FC<{
  readonly width: number;
  readonly color?: string;
}> = ({ width, color = COR.escuro }) => {
  const [, , w, h] = LETREIRO_VIEWBOX.split(" ").map(Number);
  return (
    <svg width={width} height={(width * h) / w} viewBox={LETREIRO_VIEWBOX}>
      {LETREIRO.map((d, i) => (
        <path key={i} d={d} fill={color} />
      ))}
    </svg>
  );
};

/** Letreiro "UMADSAL" da vigília (PNG oficial, textura cobre). Proporção 1043×269. */
export const LetreiroVigilia: React.FC<{ readonly width: number }> = ({
  width,
}) => (
  <Img
    src={asset("imagens/umadsal-letreiro.png")}
    style={{ width, height: (width * 269) / 1043, display: "block" }}
  />
);
