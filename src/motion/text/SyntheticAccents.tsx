/**
 * Acentos sintéticos — para fontes de display sem diacríticos.
 *
 * Muitas fontes de letreiro (e versões "personal use") mapeiam Á, É, Ã, Ç…
 * para a letra sem acento. Em português isso muda o sentido ("NÃO" vira "NAO").
 * Aqui a letra base é desenhada pela própria fonte e o sinal (´ ` ^ ~ ¨ ¸)
 * é desenhado em SVG por cima/baixo, na cor do texto, sem alterar o arquivo da fonte.
 *
 * Uso: `accents={{ capTop: 0.05 }}` em TextReveal e ExtrudedText, ou <AccentedText>.
 * `capTop` = distância (em em) do topo da caixa de linha até a altura das maiúsculas.
 * Para uma fonte com ascent A, descent D e caps C (em em) e line-height L:
 *   capTop = (L − (A + D)) / 2 + A − C   → use `capTopFromMetrics`.
 */
import React from "react";

export type AccentConfig = {
  /** Topo das maiúsculas, em em, a partir do topo da caixa de linha. */
  readonly capTop: number;
  /** Espessura do traço (em em). */
  readonly weight?: number;
  /** Cor do sinal (padrão: cor do texto). */
  readonly color?: string;
  /** Sombra/extrusão do sinal, como em CSS `filter` (ex.: "drop-shadow(...)"). */
  readonly filter?: string;
  /** Escala horizontal do sinal (fontes condensadas pedem < 1). */
  readonly width?: number;
};

type Mark = "acute" | "grave" | "circ" | "tilde" | "diaer" | "cedil";

const MAP: Record<string, [string, Mark]> = {
  Á: ["A", "acute"], É: ["E", "acute"], Í: ["I", "acute"], Ó: ["O", "acute"], Ú: ["U", "acute"],
  À: ["A", "grave"], Â: ["A", "circ"], Ê: ["E", "circ"], Ô: ["O", "circ"],
  Ã: ["A", "tilde"], Õ: ["O", "tilde"], Ü: ["U", "diaer"], Ç: ["C", "cedil"],
  á: ["a", "acute"], é: ["e", "acute"], í: ["i", "acute"], ó: ["o", "acute"], ú: ["u", "acute"],
  à: ["a", "grave"], â: ["a", "circ"], ê: ["e", "circ"], ô: ["o", "circ"],
  ã: ["a", "tilde"], õ: ["o", "tilde"], ü: ["u", "diaer"], ç: ["c", "cedil"],
};

export const capTopFromMetrics = (
  lineHeight: number,
  m: { ascent: number; descent: number; capHeight: number },
) => (lineHeight - (m.ascent + m.descent)) / 2 + m.ascent - m.capHeight;

export const hasAccents = (text: string) =>
  [...text].some((c) => MAP[c] !== undefined);

const MarkSvg: React.FC<{ mark: Mark; cfg: AccentConfig }> = ({ mark, cfg }) => {
  const w = cfg.weight ?? 0.075;
  const sx = cfg.width ?? 1;
  const below = mark === "cedil";
  // caixa do sinal: 0.5em de largura × 0.22em de altura, centrada na letra
  const box = { width: `${0.5 * sx}em`, height: "0.24em" };
  const sw = (w / 0.24) * 100; // espessura relativa à altura do viewBox (100)
  const path: Record<Mark, React.ReactNode> = {
    acute: <path d="M38 92 L66 18" strokeWidth={sw} strokeLinecap="round" />,
    grave: <path d="M62 92 L34 18" strokeWidth={sw} strokeLinecap="round" />,
    circ: <path d="M22 88 L50 22 L78 88" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
    tilde: <path d="M14 70 C26 30 42 30 50 52 C58 74 74 74 86 34" strokeWidth={sw} strokeLinecap="round" fill="none" />,
    diaer: (
      <>
        <circle cx={30} cy={60} r={sw * 0.6} />
        <circle cx={70} cy={60} r={sw * 0.6} />
      </>
    ),
    cedil: <path d="M50 4 L50 36 C78 36 80 80 40 88" strokeWidth={sw * 0.8} strokeLinecap="round" fill="none" />,
  };
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        left: "50%",
        translate: "-50% 0",
        ...box,
        top: below ? undefined : `calc(${cfg.capTop}em - 0.27em)`,
        bottom: below ? "-0.02em" : undefined,
        overflow: "visible",
        stroke: cfg.color ?? "currentColor",
        fill: cfg.color ?? "currentColor",
        filter: cfg.filter,
        pointerEvents: "none",
      }}
    >
      {path[mark]}
    </svg>
  );
};

/** Texto com acentos sintéticos (cada letra acentuada vira base + sinal). */
export const AccentedText: React.FC<{
  readonly text: string;
  readonly accents: AccentConfig;
}> = ({ text, accents }) => (
  <>
    {[...text].map((c, i) => {
      const hit = MAP[c];
      if (!hit) return <React.Fragment key={i}>{c}</React.Fragment>;
      return (
        <span key={i} style={{ position: "relative", display: "inline-block" }}>
          {hit[0]}
          <MarkSvg mark={hit[1]} cfg={accents} />
        </span>
      );
    })}
  </>
);
