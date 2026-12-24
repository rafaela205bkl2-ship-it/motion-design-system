/** Emblema da JJ em vetor, dividido em peças (vetorizado de IMG_6282, 5143 px). */
import React from "react";
import { useCurrentFrame } from "remotion";
import { overshootProgress, progressAt, useMotion } from "../../motion";
import logo from "./logo.json";
import { COR } from "./marca";

type Peca = { name: string; d: string; box: number[] };
const pecas = logo.pecas as Peca[];
const itens = pecas.filter((p) => p.name.startsWith("item"));
const letras = pecas.filter((p) => p.name === "letra");
const peca = (n: string) => pecas.find((p) => p.name === n)!;
const CX = logo.w / 2;
const CY = logo.h / 2;

/** As duas letras "JJ" do letreiro, com extrusão. */
export const GlifoJJ: React.FC<{
  readonly largura: number;
  readonly cor?: string;
  readonly sombra?: string;
  readonly extrusao?: number;
  /** Progresso de entrada de cada letra (0–1+). */
  readonly p?: readonly [number, number];
}> = ({
  largura,
  cor = COR.espuma,
  sombra = COR.queimado,
  extrusao = 14,
  p = [1, 1],
}) => {
  const m = useMotion();
  return (
    <svg
      width={m.px(largura)}
      viewBox="126 664 396 250"
      style={{ overflow: "visible", display: "block" }}
      fillRule="evenodd"
    >
      {letras.slice(0, 2).map((l, i) => {
        const [x, y, w, h] = l.box;
        return (
          <g
            key={i}
            style={{
              transformOrigin: `${x + w / 2}px ${y + h}px`,
              transform: `translateY(${(1 - p[i]) * 190}px) scale(${0.35 + 0.65 * p[i]}, ${0.35 + 0.65 * p[i]})`,
              opacity: Math.min(1, p[i] * 3),
            }}
          >
            {Array.from({ length: extrusao }, (_, k) => extrusao - k).map(
              (k) => (
                <path
                  key={k}
                  d={l.d}
                  fill={sombra}
                  transform={`translate(${k * 0.7} ${k})`}
                />
              ),
            )}
            <path d={l.d} fill={cor} />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Montagem do emblema: garrafas e taças orbitam, voam para a prateleira,
 * a moldura se abre do centro, as canecas brindam e o nome sobe.
 * Tempos em segundos a partir de `inicio`.
 */
export const LogoMontagem: React.FC<{
  readonly largura: number;
  readonly inicio?: number;
}> = ({ largura, inicio = 0 }) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const at = (s: number, d: number, e: Parameters<typeof progressAt>[4]) =>
    progressAt(frame, m.fps, inicio + s, d, e);
  const mola = (s: number, d: number, amount: number) =>
    overshootProgress({
      frame: Math.max(0, frame - (inicio + s) * m.fps),
      fps: m.fps,
      durationInFrames: d * m.fps,
      amount,
    });
  const t = frame / m.fps - inicio;
  const linha = at(0.5, 0.4, "enterStrong");
  const base = at(0.62, 0.4, "enterStrong");
  const canecas = mola(0.55, 0.42, 0.065);
  const [cx, cy, cw, ch] = peca("canecas").box;
  const abrir = (p: number) => ({
    transformOrigin: `${CX}px 0px`,
    transform: `scaleX(${p})`,
    opacity: p > 0 ? 1 : 0,
  });
  return (
    <svg
      width={m.px(largura)}
      viewBox={`0 0 ${logo.w} ${logo.h}`}
      style={{ overflow: "visible", display: "block" }}
      fill={COR.tinta}
      fillRule="evenodd"
    >
      <defs>
        <clipPath id="jj-nome">
          <rect x="0" y="650" width={logo.w} height="266" />
        </clipPath>
      </defs>
      <g style={abrir(linha)}>
        <path d={peca("molduraE").d} />
        <path d={peca("molduraD").d} />
      </g>
      <g style={abrir(base)}>
        <path d={peca("base").d} />
      </g>
      {itens.map((it, i) => {
        const [x, y, w, h] = it.box;
        const px = x + w / 2;
        const py = y + h / 2;
        const nasce = mola(i * 0.028, 0.3, 0.06);
        const voa = at(0.42 + i * 0.012, 0.42, "camera");
        const ang =
          (i / itens.length) * Math.PI * 2 - Math.PI / 2 + t * 1.5 + voa * 0.9;
        const raio = 1180 * (0.55 + 0.45 * nasce);
        const ox = CX + Math.cos(ang) * raio;
        const oy = CY + Math.sin(ang) * raio;
        const tx = (ox - px) * (1 - voa);
        const ty = (oy - py) * (1 - voa);
        const s = nasce * (2.7 - 1.7 * voa);
        return (
          <path
            key={it.name}
            d={it.d}
            style={{
              transformOrigin: `${px}px ${py}px`,
              transform: `translate(${tx}px, ${ty}px) rotate(${(1 - voa) * Math.sin(ang * 2) * 16}deg) scale(${s})`,
            }}
          />
        );
      })}
      <path
        d={peca("canecas").d}
        style={{
          transformOrigin: `${cx + cw / 2}px ${cy + ch * 0.8}px`,
          transform: `scale(${canecas}) rotate(${(1 - canecas) * -26}deg)`,
          opacity: canecas > 0 ? 1 : 0,
        }}
      />
      <g clipPath="url(#jj-nome)">
        {letras.map((l, i) => {
          const p = mola(0.72 + i * 0.018, 0.34, 0.04);
          return (
            <path
              key={i}
              d={l.d}
              style={{ transform: `translateY(${(1 - p) * 290}px)` }}
            />
          );
        })}
      </g>
    </svg>
  );
};
