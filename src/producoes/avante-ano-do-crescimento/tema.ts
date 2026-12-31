/** Identidade da campanha: papel claro, verdes de folhagem e serifa clássica, como no livreto. */
import { loadFont } from "@remotion/google-fonts/PlayfairDisplay";
import { createTheme } from "../../motion";

const { fontFamily } = loadFont("normal", {
  weights: ["600"],
  subsets: ["latin", "latin-ext"],
});

export const temaAvante = createTheme("calmo", {
  palette: {
    background: "#F4F3E8",
    surface: "#FFFFFF",
    ink: "#20392B",
    muted: "#5F7263",
    accent: "#3E8A45",
    accent2: "#A9CB7C",
    glow: "#DDE9BF",
    spectrum: ["#3E8A45", "#A9CB7C", "#20392B", "#E3B75A"],
  },
  fonts: { display: fontFamily },
  weights: { display: 600 },
  displayTracking: "-0.015em",
});

/** Cores do texto quando ele fica sobre fundo escuro (terra ou vídeo). */
export const SOBRE_TERRA = { texto: "#FBF7EA", destaque: "#CDE79A" };
