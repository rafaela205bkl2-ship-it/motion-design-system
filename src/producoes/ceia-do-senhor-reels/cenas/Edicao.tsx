/**
 * Edição completa do Reels "Ceia do Senhor" (9:16).
 *
 * Camadas, de baixo para cima:
 *  1. entrevistas (videos/vertical.mp4), com push-in lento e enquadramento
 *     alternado a cada troca de entrevistado;
 *  2. pinturas em domínio público (KenBurns) nas palavras-chave — INSERTS;
 *  3. gradação quente, vinheta e poeira na luz (sobre as pinturas);
 *  4. legenda corrida (WordCaptions): Archivo expandida amarela + destaques
 *     em Playfair Display itálica;
 *  5. encerramento: "Fazei isto em memória de mim" (Lc 22:19).
 * O áudio (voz) é a trilha da produção e corre contínuo.
 */
import { Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DustMotes,
  KenBurns,
  loadLocalFont,
  MotionProvider,
  progressAt,
  TextReveal,
  WordCaptions,
  type CaptionFont,
  type CaptionWord,
  createTheme,
  useLayout,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import {
  CORTES,
  DESTAQUES,
  FIM_FALA,
  INSERTS,
  PINTURAS,
  type Insert,
} from "../edicao";
import palavrasJson from "../palavras.json";

const palavras = palavrasJson as CaptionWord[];
const fonte = (f: string) => staticFile(`producoes/_fontes/${f}`);

loadLocalFont({
  family: "Archivo Expanded",
  url: fonte("archivo-900.woff2"),
  weight: "900",
  stretch: "125%",
});
loadLocalFont({
  family: "Playfair Display",
  url: fonte("playfair-900i.woff2"),
  weight: "400 900",
  style: "italic",
});

const AMARELO = "#F5E663";

/** Tema do encerramento: títulos na Archivo expandida. */
const temaFinal = createTheme("calmo", {
  fonts: { display: "Archivo Expanded", body: "Archivo Expanded" },
});

const LEGENDA: CaptionFont = {
  family: "Archivo Expanded",
  weight: 900,
  stretch: 125,
  size: 76,
  color: AMARELO,
  uppercase: true,
};

const DESTAQUE: CaptionFont = {
  family: "Playfair Display",
  weight: 800,
  style: "italic",
  size: 142,
  color: "#FFF4DC",
};

/** Entrevistas: alterna enquadramento aberto/fechado a cada entrevistado. */
const Entrevistas: React.FC<{ slug: string }> = ({ slug }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const k = Math.max(
    0,
    CORTES.findIndex((c, i) => t >= c && t < (CORTES[i + 1] ?? Infinity)),
  );
  const ini = CORTES[k];
  const fim = CORTES[k + 1] ?? FIM_FALA;
  const p = Math.min(1, (t - ini) / Math.max(0.1, fim - ini));
  const base = k % 2 === 0 ? 1.0 : 1.14;
  const s = base * (1 + 0.05 * p);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: "50% 30%",
          transform: `scale(${s})`,
          filter: "sepia(0.18) saturate(1.05) contrast(1.06) brightness(0.98)",
        }}
      >
        <Video
          src={staticFile(`producoes/${slug}/videos/vertical.mp4`)}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Uma pintura: entra com desfoque e leve recuo de zoom; sai com um corte. */
const Pintura: React.FC<{ slug: string; ins: Insert }> = ({ slug, ins }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const dur = ins.fim - ins.ini;
  const p = progressAt(frame, fps, 0, 5 / 30, "enterSoft");
  const [w, h] = PINTURAS[ins.img];
  return (
    <AbsoluteFill
      style={{
        opacity: p,
        filter: p < 1 ? `blur(${px(16) * (1 - p)}px)` : undefined,
        transform: `scale(${1 + 0.06 * (1 - p)})`,
        background: "#0B0705",
      }}
    >
      <AbsoluteFill
        style={{
          filter: ins.sepia
            ? "sepia(0.85) contrast(1.25) brightness(0.85)"
            : "contrast(1.05) saturate(1.05)",
        }}
      >
        <KenBurns
          src={staticFile(`producoes/${slug}/imagens/${ins.img}.jpg`)}
          width={w}
          height={h}
          from={ins.de}
          to={ins.para}
          duration={dur}
          easing="linear"
        />
      </AbsoluteFill>
      <DustMotes area={[0, 0.05, 1, 0.9]} count={28} size={6} opacity={0.45} />
    </AbsoluteFill>
  );
};

/** Gradação final comum: vinheta quente e escurecimento atrás da legenda. */
const Acabamento: React.FC = () => (
  <>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 90% 70% at 50% 42%, #00000000 55%, #0E0804B3 100%)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #00000000 50%, #0000004D 68%, #00000066 82%, #00000000 100%)",
      }}
    />
  </>
);

/** Encerramento: Lc 22:19 sobre a Ceia de Leonardo escurecida. */
const Encerramento: React.FC<{ slug: string; dur: number }> = ({
  slug,
  dur,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = interpolate(
    frame,
    [0, 8, dur * fps - 12, dur * fps],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const [w, h] = PINTURAS["ceia-leonardo"];
  const { px } = useLayout();
  return (
    <AbsoluteFill style={{ background: "#0B0705", opacity: fade }}>
      <AbsoluteFill style={{ opacity: 0.35, filter: `blur(${px(3)}px)` }}>
        <KenBurns
          src={staticFile(`producoes/${slug}/imagens/ceia-leonardo.jpg`)}
          width={w}
          height={h}
          from={{ x: 0.5, y: 0.42, zoom: 1.5 }}
          to={{ x: 0.5, y: 0.42, zoom: 1.7 }}
          duration={dur}
        />
      </AbsoluteFill>
      <DustMotes count={40} size={6} opacity={0.5} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: px(18),
          textAlign: "center",
        }}
      >
        <MotionProvider theme={temaFinal}>
          <TextReveal
            text="FAZEI ISTO"
            by="char"
            delay={0.15}
            size={92}
            font="display"
            color={AMARELO}
          />
        </MotionProvider>
        <div
          style={{
            fontFamily: "Playfair Display",
            fontStyle: "italic",
            fontWeight: 800,
            fontSize: px(110),
            color: "#FFF4DC",
            lineHeight: 1,
            opacity: interpolate(frame, [12, 24], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          em memória
          <br />
          de mim.
        </div>
        <div
          style={{
            fontFamily: "Archivo Expanded",
            fontWeight: 900,
            fontSize: px(30),
            letterSpacing: px(6),
            color: "#FFF4DCB3",
            marginTop: px(24),
            opacity: interpolate(frame, [24, 36], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          LUCAS 22:19
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Edicao: React.FC<CenaProps> = ({ cena, slug, tema }) => {
  const { fps } = useVideoConfig();
  const fimFrames = Math.round(FIM_FALA * fps);
  const total = Math.round(cena.duracao * fps);
  return (
    <MotionProvider theme={tema}>
      <AbsoluteFill style={{ background: "#000" }}>
        <Sequence durationInFrames={fimFrames} name="Entrevistas">
          <Entrevistas slug={slug} />
        </Sequence>
        {INSERTS.map((ins, i) => (
          <Sequence
            key={i}
            from={Math.round(ins.ini * fps)}
            durationInFrames={Math.round((ins.fim - ins.ini) * fps)}
            name={`Pintura: ${ins.fala}`}
          >
            <Pintura slug={slug} ins={ins} />
          </Sequence>
        ))}
        <Acabamento />
        <WordCaptions
          words={palavras}
          font={LEGENDA}
          emphasisFont={DESTAQUE}
          emphasis={DESTAQUES}
          maxWords={3}
          linger={0.5}
          y={0.66}
          maxWidth={920}
        />
        <Sequence
          from={fimFrames}
          durationInFrames={total - fimFrames}
          name="Encerramento"
        >
          <Encerramento slug={slug} dur={(total - fimFrames) / fps} />
        </Sequence>
      </AbsoluteFill>
    </MotionProvider>
  );
};
