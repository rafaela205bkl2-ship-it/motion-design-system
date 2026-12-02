/**
 * Vinho São Jorge — "O tempo passa. A tradição permanece."
 * Montagem final (9:16, 24 fps, 32 s). Os planos são renders 3D (Blender/Cycles) em
 * public/producoes/vinho-sao-jorge/planos/<plano>/q_0001.jpg… (gerados por 3d/publicar_quadros.sh).
 * Tempos espelham producoes/vinho-sao-jorge/storyboard.md; a trilha tem 80 BPM (batida = 0,75 s).
 */
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/CormorantGaramond";
import {
  DustField,
  Disperse,
  Engrave,
  FilmFinish,
  FrameSequence,
  LightShaft,
  MotionProvider,
  TextReveal,
  createTheme,
  useLayout,
} from "../../motion";

const { fontFamily: cormorant } = loadFont("normal", { weights: ["500", "600"], subsets: ["latin", "latin-ext"] });

export const FPS = 24;
export const DURACAO_S = 32;
const PASTA = "producoes/vinho-sao-jorge/planos";

/** Identidade da campanha: serifa romana clássica, ouro antigo sobre preto de pedra. */
const temaSaoJorge = createTheme("calmo", {
  palette: {
    background: "#0B0A09",
    surface: "#1A1512",
    ink: "#E3C58A",
    muted: "#B08D57",
    accent: "#940A07",
    accent2: "#648E24",
    glow: "#4A0A12",
  },
  fonts: { display: cormorant, body: cormorant },
});

const s2f = (s: number) => Math.round(s * FPS);

/** Plano com dissolve de entrada (em segundos) por opacidade. */
const Plano: React.FC<{
  readonly de: number;
  readonly ate: number;
  readonly dissolve?: number;
  readonly children: React.ReactNode;
}> = ({ de, ate, dissolve = 0, children }) => (
  <Sequence from={s2f(de)} durationInFrames={s2f(ate) - s2f(de)} layout="none">
    <Dissolve dur={dissolve}>{children}</Dissolve>
  </Sequence>
);

const Dissolve: React.FC<{ readonly dur: number; readonly children: React.ReactNode }> = ({ dur, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const op = dur > 0 ? interpolate(frame / fps, [0, dur], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return <AbsoluteFill style={{ opacity: op }}>{children}</AbsoluteFill>;
};

/** Ouro antigo com brilho que corre pela letra (gradiente recortado no texto). */
const ouro = (brilho: number): React.CSSProperties => ({
  backgroundImage: `linear-gradient(100deg, #8A6430 0%, #C9A15A ${18 + brilho * 60}%, #F6E2AE ${26 + brilho * 60}%, #C9A15A ${34 + brilho * 60}%, #7A5527 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.85))",
});

const Slogan: React.FC = () => {
  const frame = useCurrentFrame();
  const { px } = useLayout();
  const t = frame / FPS; // relativo ao início do plano 12 (24,833 s)
  const T0 = 24.833;
  const linha: React.CSSProperties = {
    fontFamily: cormorant,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.16em",
    textAlign: "center",
    lineHeight: 1.12,
  };
  const brilho = interpolate(t + T0, [29.4, 31.2], [-0.4, 1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      {/* "O TEMPO PASSA." — revela por letra e é levado pelo vento (o tempo passa de verdade) */}
      <div style={{ position: "absolute", top: "13.5%", width: "100%", display: "flex", justifyContent: "center" }}>
        <Disperse at={26.45 - T0} duration={1.0} sweep={0.6} cols={44} rows={7} distance={300} lift={110}>
          <div style={{ ...linha, fontSize: px(80), padding: `0 ${px(40)}px` }}>
            <TextReveal
              text="O TEMPO PASSA."
              by="char"
              delay={25.2 - T0}
              stagger={0.045}
              duration={0.7}
              size={80}
              weight={600}
              tracking="0.16em"
              uppercase
              color="#E3C58A"
              from={{ y: 0, blur: 14, scale: 1.04 }}
            />
          </div>
        </Disperse>
      </div>
      {/* "A TRADIÇÃO PERMANECE." — gravada em ouro; não se move mais */}
      <div style={{ position: "absolute", top: "11.5%", width: "100%", display: "flex", justifyContent: "center" }}>
        <Engrave at={27.75 - T0} duration={1.35} glowWidth={30} sparks={34}>
          <div style={{ ...linha, fontSize: px(92), ...ouro(brilho) }}>
            A TRADIÇÃO
            <br />
            PERMANECE.
          </div>
        </Engrave>
      </div>
      {/* advertência legal (CONAR) */}
      <div
        style={{
          position: "absolute",
          bottom: "6.5%",
          fontFamily: cormorant,
          fontWeight: 600,
          fontSize: px(34),
          letterSpacing: "0.3em",
          color: "rgba(242,238,230,0.72)",
          opacity: interpolate(t + T0, [30.0, 30.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        BEBA COM MODERAÇÃO.
      </div>
    </AbsoluteFill>
  );
};

const DesdeRotulo: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    <div style={{ position: "absolute", top: "13%" }}>
      <TextReveal
        text="DESDE 1996"
        by="char"
        delay={0}
        stagger={0.05}
        duration={0.6}
        size={40}
        weight={600}
        tracking="0.42em"
        color="#C9A15A"
        exitAt={1.15}
        exitBy="all"
        from={{ y: 0, blur: 12 }}
      />
    </div>
  </AbsoluteFill>
);

export const Filme: React.FC = () => {
  return (
    <MotionProvider theme={temaSaoJorge}>
      <AbsoluteFill style={{ background: "#000" }}>
        {/* ATO 1 — O TEMPO: a gota e o relevo na pedra */}
        <Plano de={0} ate={6.25}>
          <FrameSequence dir={`${PASTA}/p01_pedra`} count={144} />
          <LightShaft x={0.18} y={-0.08} angle={22} width={[90, 380]} intensity={0.42} fadeIn={1.2} fadeOutAt={2.3} fadeOut={1.4} />
          <DustField count={70} seed="ato1" size={[2, 6]} drift={9} angle={-70} opacity={0.5} blur={5} area={[0, 0, 0.75, 0.7]} fadeOutAt={5} fadeOut={1.2} />
        </Plano>
        {/* ATO 2 — A TRADIÇÃO: armadura, espadas, manto */}
        <Plano de={5.875} ate={8.625} dissolve={0.25}>
          {/* aço saiu chapado: mais contraste e menos luz para ler como metal */}
          <AbsoluteFill style={{ filter: "brightness(0.78) contrast(1.35) saturate(1.1)" }}>
            <FrameSequence dir={`${PASTA}/p03_armadura`} count={60} zoom={[1.0, 1.06]} zoomDuration={2.75} />
          </AbsoluteFill>
          <DustField count={40} seed="brasas" glow color="#FF8A3D" size={[2, 5]} drift={60} angle={-95} sway={25} opacity={0.8} blur={3} flicker={0.6} />
        </Plano>
        <Plano de={8.375} ate={11.5} dissolve={0.25}>
          {/* folhas renderizadas escuras: ergue meio-tom na composição */}
          <AbsoluteFill style={{ filter: "brightness(1.35) contrast(1.08)" }}>
            <FrameSequence dir={`${PASTA}/p04_espadas`} count={60} />
          </AbsoluteFill>
        </Plano>
        {/* ATO 3 — A TRANSFORMAÇÃO (o primeiro quadro segura sob o manto) */}
        <Plano de={11.25} ate={18.0}>
          <FrameSequence dir={`${PASTA}/p06_transformacao`} count={144} delay={0.75} />
          <Sequence from={s2f(12.6 - 11.25)} durationInFrames={s2f(1.6)} layout="none">
            <DesdeRotulo />
          </Sequence>
          <Sequence from={s2f(17.36 - 11.25)} layout="none">
            <FilmFinish grain={0} vignette={0} fadeIn={0} fadeOutAt={0} fadeOut={0.1} />
          </Sequence>
        </Plano>
        <Plano de={10.5} ate={12.0}>
          <FrameSequence dir={`${PASTA}/p05_manto`} count={36} ext=".png" />
        </Plano>
        {/* ATO 4 — A REVELAÇÃO (corte seco do silêncio para o impacto: o único da peça) */}
        <Plano de={18.0} ate={19.0}>
          <FrameSequence dir={`${PASTA}/p08_impacto`} count={24} />
        </Plano>
        <Plano de={19.0} ate={19.84}>
          <FrameSequence dir={`${PASTA}/p09_detalhes`} first={1} count={20} />
        </Plano>
        <Plano de={19.667} ate={20.5} dissolve={0.167}>
          <FrameSequence dir={`${PASTA}/p09_detalhes`} first={21} count={20} />
        </Plano>
        <Plano de={20.333} ate={21.17} dissolve={0.167}>
          <FrameSequence dir={`${PASTA}/p09_detalhes`} first={41} count={20} />
        </Plano>
        <Plano de={21.0} ate={23.0} dissolve={0.17}>
          <FrameSequence dir={`${PASTA}/p10_cavaleiro`} count={48} />
        </Plano>
        <Plano de={22.833} ate={24.84} dissolve={0.17}>
          <FrameSequence dir={`${PASTA}/p11_orbita`} count={48} />
          <DustField count={30} seed="orbita" glow color="#FFB070" size={[2, 5]} drift={25} angle={-100} opacity={0.6} blur={4} flicker={0.5} />
        </Plano>
        {/* ATO 5 — A ASSINATURA: placa estática + push-in de 2%, poeira e slogan */}
        <Plano de={24.833} ate={32}>
          <FrameSequence dir={`${PASTA}/p12_assinatura`} count={1} zoom={[1, 1.02]} zoomDuration={7.2} />
          <DustField count={45} seed="assinatura" color="#F2E6D0" size={[2, 6]} drift={10} angle={-60} opacity={0.4} blur={5} area={[0, 0, 1, 0.75]} />
          <Slogan />
        </Plano>
        <FilmFinish grain={0.07} vignette={0.38} tint="#8a4a1c" tintAmount={0.1} fadeIn={0.5} />
        <Audio src={staticFile("producoes/vinho-sao-jorge/audio/mix-final.wav")} />
      </AbsoluteFill>
    </MotionProvider>
  );
};
