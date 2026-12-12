/**
 * Tempos da edição "Ceia do Senhor — Motion" (segundos do áudio original).
 * TELAS = trechos em que o motion ocupa a tela inteira (sem legenda corrida).
 */
export const FIM_FALA = 94.3;

export const TELAS: [number, number][] = [
  [0, 3.65], // abertura: botão "Santa Ceia" inunda a tela
  [10.2, 14.1], // lista 3D: lembrar / comunhão
  [31.8, 37.7], // promessa: cearemos com Ele na eternidade
  [45.3, 54.1], // não é um evento → ordenança
  [54.1, 60.5], // sofreu / morreu / vida
  [68.5, 72.3], // nos reunimos
];

export const naTela = (t: number) => TELAS.some(([a, b]) => t >= a && t < b);

/** Tamanho natural das imagens em public/producoes/ceia-do-senhor-motion/imagens/. */
export const IMAGENS = {
  "ceia-brinde": [1344, 756],
  "ceia-pov": [1536, 720],
  "biblia-lucas22": [1536, 302],
  "ceia-leonardo": [2400, 1251],
  "ceia-juanes": [2400, 1682],
  "ceu-martin": [2248, 1440],
  "crucificado-velazquez": [1609, 2400],
  "emaus-caravaggio": [2400, 1707],
  "emaus-rembrandt": [1930, 2000],
  "getsemani-bloch": [1791, 2400],
  "ressurreicao-bloch": [1000, 1400],
} as const;

export type Imagem = keyof typeof IMAGENS;

/** Rostos na imagem "ceia-brinde" (foco em fração), para os avatares. */
export const ROSTOS: [number, number][] = [
  [0.645, 0.37], // Jesus
  [0.06, 0.45],
  [0.165, 0.42],
  [0.245, 0.45],
  [0.38, 0.43],
  [0.47, 0.42],
  [0.795, 0.44],
  [0.86, 0.47],
];

/** Palavras (índice em palavras.json) destacadas na legenda corrida. */
export const DESTAQUES = [
  14, 25, 54, 58, 65, 67, 80, 84, 86, 97, 114, 117, 125, 129, 176, 181, 186,
  210, 211, 218, 237, 240, 242, 246, 248, 252, 266,
];
