/**
 * Identidade da Vigília UMADSAL — extraída da pasta IDENTIDADE do Drive.
 *
 * Cores (cartela "IMG_5364"): #271D1B, #4C362B, #FEECD4, faixa dourada #83663A.
 * Cobre (letreiro "umadsal.PNG" e árvore em meio-tom "IMG_0529"): #A97B61 / #7C5644.
 * Fontes (pasta FONTES): Rennes (letreiro) e Helvetica Neue Black/Bold/Medium.
 * Helvetica Neue não veio em arquivo: usamos Inter (900/700/500), a neo-grotesca
 * livre mais próxima. Troque `TEXTO` se o arquivo da Helvetica for fornecido.
 */
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { loadLocalFont } from "../../lib/fonts";
import { capTopFromMetrics, createTheme } from "../../motion";

export const SLUG = "vigilia-umadsal";
export const asset = (f: string) => staticFile(`producoes/${SLUG}/${f}`);

export const COR = {
  escuro: "#271D1B",
  marrom: "#4C362B",
  creme: "#FEECD4",
  ouro: "#83663A",
  cobre: "#A97B61",
  cobreEscuro: "#7C5644",
  cremeClaro: "#FFF7EC",
} as const;

/** Cores de marcas externas — só dentro dos próprios logotipos/interfaces. */
export const EXTERNO = {
  whatsapp: "#25D366",
  whatsappEscuro: "#128C7E",
  lido: "#34B7F1",
  alerta: "#FF3B30",
} as const;

export const LETREIRO = "Rennes";
/** Métricas da Rennes (hhea 750/−200, caps 699 em 1000). */
const RENNES = { ascent: 0.75, descent: 0.2, capHeight: 0.699 };
/**
 * A Rennes "Personal Use" não tem acentos (Á→A, Ã→A…): desenhamos os sinais
 * por cima com os acentos sintéticos da biblioteca. `lh` = line-height usado.
 */
export const acentos = (lh = 0.95) => ({ capTop: capTopFromMetrics(lh, RENNES), width: 0.85, weight: 0.08 });
loadFont({
  family: LETREIRO,
  url: asset("fontes/rennes.otf"),
  weight: "400",
}).catch(() => undefined);

const inter = loadLocalFont("Inter", ["500", "700", "900"]);
export const TEXTO = inter.fontFamily;

export const tema = createTheme("vibrante", {
  palette: {
    background: COR.creme,
    surface: COR.creme,
    ink: COR.escuro,
    muted: COR.marrom,
    accent: COR.cobre,
    accent2: COR.ouro,
    glow: COR.cremeClaro,
    spectrum: [COR.cobre, COR.ouro, COR.marrom, COR.creme, COR.cobreEscuro],
  },
  fonts: { display: LETREIRO, body: TEXTO },
  weights: { display: 400, body: 700 },
  displayTracking: "0.01em",
});
