/**
 * Plano de edição do Reels "Ceia do Senhor" — tudo em segundos do áudio original.
 * Pinturas: domínio público (Wikimedia Commons); créditos em producoes/ceia-do-senhor-reels/creditos.md.
 */
import type { KenBurnsFrame } from "../../motion";

/** Tamanho natural das imagens em public/producoes/ceia-do-senhor-reels/imagens/. */
export const PINTURAS = {
  "ceia-leonardo": [2400, 1251],
  "ceia-juanes": [2400, 1682],
  "ceu-martin": [2248, 1440],
  "crucificado-velazquez": [1609, 2400],
  "emaus-caravaggio": [2400, 1707],
  "emaus-rembrandt": [1930, 2000],
  "getsemani-bloch": [1791, 2400],
  "ressurreicao-bloch": [1000, 1400],
} as const;

export type Pintura = keyof typeof PINTURAS;

export type Insert = {
  ini: number;
  fim: number;
  img: Pintura;
  de: KenBurnsFrame;
  para: KenBurnsFrame;
  /** Gravura em preto e branco: tingir de sépia. */
  sepia?: boolean;
  /** O que está sendo dito (nota). */
  fala: string;
};

const f = (x: number, y: number, zoom: number): KenBurnsFrame => ({
  x,
  y,
  zoom,
});

export const INSERTS: Insert[] = [
  {
    ini: 0,
    fim: 1.7,
    img: "ceia-leonardo",
    de: f(0.5, 0.45, 1),
    para: f(0.5, 0.42, 1.25),
    fala: "Todas às vezes…",
  },
  {
    ini: 6.9,
    fim: 9.1,
    img: "ceia-juanes",
    de: f(0.5, 0.36, 1.7),
    para: f(0.5, 0.31, 2.1),
    fala: "o Senhor separou para nós",
  },
  {
    ini: 10.8,
    fim: 12.15,
    img: "crucificado-velazquez",
    de: f(0.5, 0.35, 1),
    para: f(0.5, 0.2, 1.5),
    fala: "lembrar de Sua morte",
  },
  {
    ini: 23.4,
    fim: 26.05,
    img: "emaus-caravaggio",
    de: f(0.33, 0.45, 1.05),
    para: f(0.5, 0.36, 1.25),
    fala: "o calor da Igreja, da comunhão dos irmãos",
  },
  {
    ini: 33.95,
    fim: 37.7,
    img: "ceu-martin",
    de: f(0.2, 0.45, 1),
    para: f(0.75, 0.4, 1.1),
    fala: "um dia cearemos com Ele na eternidade",
  },
  {
    ini: 39.2,
    fim: 41.2,
    img: "emaus-rembrandt",
    de: f(0.45, 0.6, 1.3),
    para: f(0.42, 0.6, 1.7),
    fala: "momento de intimidade",
  },
  {
    ini: 43.2,
    fim: 45.2,
    img: "ressurreicao-bloch",
    de: f(0.5, 0.35, 1.1),
    para: f(0.5, 0.15, 1.5),
    fala: "Cristo, que é a cabeça da Igreja",
  },
  {
    ini: 49.0,
    fim: 51.0,
    img: "ceia-juanes",
    de: f(0.5, 0.3, 2.4),
    para: f(0.48, 0.29, 2.8),
    fala: "uma ordenança que Cristo deixou",
  },
  {
    ini: 54.1,
    fim: 57.2,
    img: "getsemani-bloch",
    de: f(0.43, 0.62, 1.5),
    para: f(0.45, 0.6, 1.9),
    sepia: true,
    fala: "Ele sofreu",
  },
  {
    ini: 57.2,
    fim: 59.0,
    img: "crucificado-velazquez",
    de: f(0.5, 0.5, 1),
    para: f(0.5, 0.3, 1.3),
    fala: "e morreu",
  },
  {
    ini: 59.0,
    fim: 60.5,
    img: "ressurreicao-bloch",
    de: f(0.5, 0.3, 1.2),
    para: f(0.5, 0.25, 1.35),
    fala: "para nos dar a vida",
  },
  {
    ini: 62.8,
    fim: 64.9,
    img: "crucificado-velazquez",
    de: f(0.5, 0.17, 2.6),
    para: f(0.5, 0.17, 3),
    fala: "lembrar do sacrifício",
  },
  {
    ini: 69.5,
    fim: 72.1,
    img: "ceia-leonardo",
    de: f(0.3, 0.45, 1),
    para: f(0.7, 0.45, 1),
    fala: "nos reunimos para congratularmos com Ele",
  },
  {
    ini: 78.4,
    fim: 80.2,
    img: "ceia-leonardo",
    de: f(0.5, 0.42, 1.4),
    para: f(0.5, 0.42, 1.8),
    fala: "a nossa última Ceia do Ano",
  },
  {
    ini: 86.5,
    fim: 89.9,
    img: "ceia-juanes",
    de: f(0.5, 0.42, 1.05),
    para: f(0.5, 0.36, 1.3),
    fala: "celebrar, agradecer, fazer memória",
  },
  {
    ini: 90.5,
    fim: 94.3,
    img: "ressurreicao-bloch",
    de: f(0.5, 0.5, 1),
    para: f(0.5, 0.3, 1.25),
    fala: "o que Ele fez por nós… gratidão a Ele",
  },
];

/** Cortes entre entrevistados (s) — usados para variar o enquadramento. */
export const CORTES = [0, 14.1, 26.13, 45.27, 54.37, 64.73, 72.27, 94.3];

/** Fim da fala; depois disso entra o encerramento. */
export const FIM_FALA = 94.3;

/** Palavras (índice em palavras.json) destacadas em serifada itálica. */
export const DESTAQUES = [
  8, 9, 39, 47, 65, 67, 80, 86, 97, 112, 117, 125, 129, 146, 161, 163, 168, 176,
  186, 218, 242, 246, 252, 266,
];
