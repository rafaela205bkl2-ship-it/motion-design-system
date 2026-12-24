import { loadFont as loadGabarito } from "@remotion/google-fonts/Gabarito";
import { loadFont as loadSofia } from "@remotion/google-fonts/SofiaSansExtraCondensed";
import { createTheme } from "../../motion";

const sofia = loadSofia("normal", {
  weights: ["900"],
  subsets: ["latin", "latin-ext"],
});
const gabarito = loadGabarito("normal", {
  weights: ["500", "700"],
  subsets: ["latin", "latin-ext"],
});

/** Cores do emblema (âmbar medido no arquivo original: 242,159,5) + espuma e barro. */
export const COR = {
  ambar: "#F29F05",
  ambarClaro: "#FFC247",
  preto: "#0B0A08",
  espuma: "#FFF3DC",
  barro: "#D9C7A8",
  verde: "#25D366",
};

/** Identidade da JJ sobre o ritmo do tema vibrante. */
export const temaJJ = createTheme("vibrante", {
  palette: {
    background: COR.ambar,
    surface: COR.espuma,
    ink: COR.preto,
    muted: "#4A3410",
    accent: COR.espuma,
    accent2: COR.preto,
    glow: COR.ambarClaro,
  },
  fonts: { display: sofia.fontFamily, body: gabarito.fontFamily },
  weights: { display: 900, body: 700 },
  displayTracking: "-0.015em",
  motion: { overshoot: 0.04 },
});
