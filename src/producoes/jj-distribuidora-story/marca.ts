/** Identidade da JJ Distribuidora: dados oficiais, paleta e tema. */
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadYellowtail } from "@remotion/google-fonts/Yellowtail";
import { createTheme } from "../../motion";

const titulo = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});
const apoio = loadOswald("normal", {
  weights: ["500", "600"],
  subsets: ["latin", "latin-ext"],
});

const manuscrita = loadYellowtail("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});
/** Manuscrita de pincel: a fala, sempre por cima da letra condensada. */
export const MANUSCRITA = manuscrita.fontFamily;

export const DADOS = {
  whatsapp: "(75) 98180-0028",
  endereco: [
    "Rua Papa João XXIII, 2633 – Tomba",
    "Feira de Santana – 44090-652, BA",
  ],
  aviso: "Beba com moderação. Venda proibida para menores de 18 anos.",
} as const;

export const COR = {
  /** Âmbar medido no arquivo original da logo (IMG_6282). */
  ambar: "#F29F05",
  creme: "#F4E6C6",
  cremeApagado: "#DDCBA2",
  tinta: "#140C06",
  /** Laranja queimado da peça "Se for beber, pede pelo zap". */
  queimado: "#B43F07",
  espuma: "#FFF4DC",
  whatsapp: "#25D366",
  sombra: "#5E1A04",
  rosa: "#E2557A",
  turquesa: "#17A398",
  turquesaEscuro: "#0C6E69",
  amarelo: "#F6B21B",
  azul: "#2459A8",
  verde: "#3B8F4A",
  vermelho: "#CF3A17",
} as const;

/** Cores do casario e das fitas. */
export const FESTA = [
  COR.rosa,
  COR.turquesa,
  COR.amarelo,
  COR.azul,
  COR.vermelho,
  COR.verde,
] as const;

export const temaJJ = createTheme("vibrante", {
  palette: {
    background: COR.ambar,
    surface: COR.creme,
    ink: COR.tinta,
    muted: "#5B3A12",
    accent: COR.ambar,
    accent2: COR.queimado,
    glow: "#FFC74A",
  },
  fonts: { display: titulo.fontFamily, body: apoio.fontFamily },
  weights: { display: 400, body: 600 },
  // os tempos das cenas já estão na grade da música
  motion: { speed: 1, intensity: 1 },
});

/** Música a 150 BPM: uma batida = 12 quadros, primeira em 8. */
export const FPS = 30;
export const batida = (n: number) => (8 + 12 * n) / FPS;

/** Início de cada cena na linha do tempo (já descontadas as transições). */
export const INICIO = { c1: 0, c2: 50, c3: 99, c4: 147, c5: 221, c6: 280 };
/** Converte quadro global em segundos locais da cena. */
export const local = (cena: keyof typeof INICIO, quadro: number) =>
  (quadro - INICIO[cena]) / FPS;

/** Glifo do WhatsApp (Simple Icons, CC0), viewBox 24. */
export const WHATSAPP_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";
