/**
 * Edição "Ceia do Senhor — Motion" (16:9, ~99 s).
 *
 * Linguagem: motion de interface em 3D (referência "Spotify … motion 100%
 * com o Claude"), em dourado de vela sobre preto quente:
 *  - entrevistas na horizontal; os elementos ocupam a parede vazia à esquerda
 *    e a legenda corrida aparece embaixo;
 *  - nos momentos fortes (TELAS), o motion ocupa a tela inteira.
 * Todos os tempos são absolutos, em segundos do áudio (edicao.ts / palavras.json).
 */
import { Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DustMotes,
  GlassCard,
  loadLocalFont,
  MotionProvider,
  progressAt,
  SoundCues,
  Typewriter,
  useLayout,
  WordCaptions,
  type CaptionFont,
  type CaptionWord,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { DESTAQUES, FIM_FALA, naTela } from "../edicao";
import palavrasJson from "../palavras.json";
import { SFX } from "./Sfx";

const SLUG = "ceia-do-senhor-motion";

loadLocalFont({
  family: "Archivo Expanded",
  url: staticFile("producoes/_fontes/archivo-900.woff2"),
  weight: "900",
  stretch: "125%",
});
loadLocalFont({
  family: "Playfair Display",
  url: staticFile("producoes/_fontes/playfair-900i.woff2"),
  weight: "400 900",
  style: "italic",
});

const OURO = "#E8B04B";
const CREME = "#FFF4DC";
const SERIFA = "Playfair Display";

// a legenda corrida só aparece fora das telas de motion
const palavras = (palavrasJson as CaptionWord[]).filter((w) => !naTela(w.s));
const destaques = DESTAQUES.map((i) => (palavrasJson as CaptionWord[])[i])
  .map((w) => palavras.indexOf(w))
  .filter((i) => i >= 0);

const LEGENDA: CaptionFont = {
  family: "Archivo Expanded",
  weight: 900,
  stretch: 125,
  size: 50,
  color: "#F5E663",
  uppercase: true,
};
const LEGENDA_DESTAQUE: CaptionFont = {
  family: SERIFA,
  weight: 800,
  style: "italic",
  size: 92,
  color: CREME,
};

// ------------------------------------------------------------------ peças

/** Mostra os filhos só entre a e b (segundos). */
const Em: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({
  a,
  b,
  children,
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return t >= a && t < b ? <>{children}</> : null;
};

/** Fundo das telas de motion: preto quente, halo dourado, poeira. */
const Fundo: React.FC<{ halo?: [number, number] }> = ({
  halo = [0.5, 0.45],
}) => {
  return (
    <AbsoluteFill style={{ background: "#0C0907" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 55% at ${halo[0] * 100}% ${halo[1] * 100}%, #3A2710 0%, #0C090700 70%)`,
        }}
      />
      <DustMotes count={50} size={5} opacity={0.45} />
    </AbsoluteFill>
  );
};

const Rotulo: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
}> = ({ children, size = 22, color = OURO }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        fontFamily: "Archivo Expanded",
        fontWeight: 900,
        fontSize: px(size),
        letterSpacing: px(size * 0.18),
        color,
      }}
    >
      {children}
    </div>
  );
};

// ------------------------------------------------------------------ entrevistas

const Entrevistas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const s = 1.02 + 0.03 * ((t % 12) / 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${s})`,
          transformOrigin: "65% 35%",
          filter: "sepia(0.2) saturate(1.04) contrast(1.06) brightness(0.96)",
        }}
      >
        <Video
          src={staticFile(`producoes/${SLUG}/videos/horizontal.mp4`)}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </AbsoluteFill>
      {/* parede da esquerda mais escura, para os elementos lerem bem */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, #0C0907D9 0%, #0C090799 32%, #0C090700 55%), linear-gradient(0deg, #000000AA 0%, #00000000 30%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ telas cheias

const Encerramento: React.FC<{ fim: number }> = ({ fim }) => {
  const { px } = useLayout();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const a = FIM_FALA;
  const nome = progressAt(frame, fps, a + 0.8, 0.7, "enterStrong");
  const fade = interpolate(t, [fim - 0.6, fim], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Em a={a} b={fim}>
      <AbsoluteFill style={{ opacity: fade }}>
        <Fundo halo={[0.5, 0.35]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: fade }}>
        <div
          style={{
            position: "absolute",
            left: px(0),
            right: px(0),
            top: "38%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: SERIFA,
              fontStyle: "italic",
              fontWeight: 800,
              fontSize: px(124),
              lineHeight: 1.1,
              color: CREME,
              whiteSpace: "nowrap",
              clipPath: `inset(-20% ${(1 - nome) * 100}% -20% 0)`,
              transform: `translateX(${px(-40 * (1 - nome))}px)`,
              filter: `blur(${px(8 * (1 - nome))}px)`,
            }}
          >
            Ceia do Senhor
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: px(0),
            right: px(0),
            top: "58%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: px(18),
          }}
        >
          <Typewriter
            text="“Fazei isto em *memória* de mim.”"
            delay={a + 1.7}
            cps={26}
            size={52}
            align="center"
          />
          <div
            style={{
              opacity: progressAt(frame, fps, a + 3.0, 0.4, "enterSoft"),
            }}
          >
            <Rotulo size={24}>LUCAS 22:19</Rotulo>
          </div>
        </div>
      </AbsoluteFill>
    </Em>
  );
};

// ------------------------------------------------------------------ elementos sobre as entrevistas

const Lateral: React.FC = () => {
  const { px } = useLayout();
  return (
    <>
      {/* 6,3–10,2: o dia que o Senhor separou */}
      <GlassCard
        width={560}
        height={330}
        x={0.24}
        y={0.42}
        delay={6.2}
        exitAt={10.0}
        tiltY={12}
      >
        <div
          style={{
            padding: `${px(34)}px ${px(40)}px`,
            display: "flex",
            flexDirection: "column",
            gap: px(10),
          }}
        >
          <Rotulo>DIA SEPARADO</Rotulo>
          <div
            style={{
              fontFamily: SERIFA,
              fontStyle: "italic",
              fontWeight: 800,
              fontSize: px(92),
              color: CREME,
              lineHeight: 1,
            }}
          >
            Santa Ceia
          </div>
          <div style={{ height: px(8) }} />
          <Typewriter
            text="pelo *Senhor*, para nós."
            delay={7.1}
            cps={20}
            size={38}
          />
        </div>
      </GlassCard>

      {/* 10,2–14,1: o dia de lembrar e de estar em comunhão */}
      <div style={{ position: "absolute", left: "6.5%", top: "36%" }}>
        <Typewriter
          text="o dia de *lembrar*"
          delay={10.3}
          cps={24}
          size={64}
          exitAt={13.95}
        />
        <div style={{ height: px(10) }} />
        <Typewriter
          text="e de estar em *comunhão*"
          delay={12.6}
          cps={26}
          size={64}
          caret={false}
          exitAt={13.95}
        />
      </div>

      {/* 28,4–31,7: visão futura, escatológica */}
      <div style={{ position: "absolute", left: "6%", top: "34%" }}>
        <Typewriter
          text="uma visão *futura*,"
          delay={28.4}
          cps={22}
          size={60}
          caret={false}
          exitAt={31.6}
        />
        <Typewriter
          text="escatológica"
          delay={30.05}
          cps={18}
          size={104}
          font={SERIFA}
          italic
          weight={800}
          highlightColor={OURO}
          exitAt={31.6}
        />
      </div>

      {/* 31,9–37,6: promessa — cearemos com Ele na eternidade */}
      <div style={{ position: "absolute", left: "6%", top: "28%" }}>
        <Em a={31.9} b={37.6}>
          <Rotulo>UMA PROMESSA GLORIOSA</Rotulo>
        </Em>
        <div style={{ height: px(20) }} />
        <Typewriter
          text="um dia"
          delay={34.0}
          cps={20}
          size={56}
          caret={false}
          exitAt={37.6}
        />
        <Typewriter
          text="cearemos com Ele"
          delay={34.6}
          cps={22}
          size={96}
          font={SERIFA}
          italic
          weight={800}
          caret={false}
          exitAt={37.6}
        />
        <Typewriter
          text="na *eternidade*."
          delay={36.1}
          cps={24}
          size={96}
          font={SERIFA}
          italic
          weight={800}
          exitAt={37.6}
        />
      </div>

      {/* 37,8–42,8: alegria, comunhão, intimidade */}
      <div style={{ position: "absolute", left: "6.5%", top: "30%" }}>
        <Typewriter
          text="*alegria*,"
          delay={37.8}
          cps={20}
          size={84}
          font={SERIFA}
          italic
          weight={800}
          caret={false}
          exitAt={42.8}
        />
        <Typewriter
          text="*comunhão*,"
          delay={38.55}
          cps={20}
          size={84}
          font={SERIFA}
          italic
          weight={800}
          caret={false}
          exitAt={42.8}
        />
        <Typewriter
          text="*intimidade*."
          delay={40.5}
          cps={20}
          size={84}
          font={SERIFA}
          italic
          weight={800}
          exitAt={42.8}
        />
      </div>

      {/* 43,1–45,2: Cristo, a cabeça da Igreja */}
      <div style={{ position: "absolute", left: "6.5%", top: "36%" }}>
        <Typewriter
          text="Cristo,"
          delay={43.15}
          cps={18}
          size={56}
          caret={false}
          exitAt={45.1}
        />
        <Typewriter
          text="a *cabeça* da Igreja"
          delay={43.6}
          cps={24}
          size={96}
          font={SERIFA}
          italic
          weight={800}
          exitAt={45.1}
        />
      </div>

      {/* 54,4–60,5: Ele sofreu, morreu, para nos dar a vida */}
      <div style={{ position: "absolute", left: "6.5%", top: "26%" }}>
        <Typewriter
          text="Ele *sofreu*,"
          delay={54.85}
          cps={16}
          size={96}
          font={SERIFA}
          italic
          weight={800}
          caret={false}
          exitAt={60.5}
        />
        <Typewriter
          text="e *morreu*,"
          delay={57.25}
          cps={16}
          size={96}
          font={SERIFA}
          italic
          weight={800}
          caret={false}
          exitAt={60.5}
        />
        <Typewriter
          text="para nos dar a *vida*."
          delay={58.95}
          cps={22}
          size={96}
          font={SERIFA}
          italic
          weight={800}
          exitAt={60.5}
        />
      </div>

      {/* 61,4–66,0: como a palavra diz — lembrar do sacrifício */}
      <div style={{ position: "absolute", left: "6.5%", top: "40%" }}>
        <Typewriter
          text="“lembrar do *sacrifício*”"
          delay={62.75}
          cps={24}
          size={72}
          exitAt={66.0}
        />
      </div>
      <div style={{ position: "absolute", left: "8%", top: "40%" }}>
        <Em a={67.3} b={68.5}>
          <Typewriter
            text="*precioso.*"
            delay={67.4}
            cps={18}
            size={110}
            font={SERIFA}
            italic
            weight={800}
            caret={false}
          />
        </Em>
      </div>

      {/* 69,9–72,2: nos reunimos para congratularmos com Ele */}
      <div style={{ position: "absolute", left: "6.5%", top: "38%" }}>
        <Typewriter
          text="nos reunimos para"
          delay={69.9}
          cps={26}
          size={56}
          caret={false}
          exitAt={72.2}
        />
        <Typewriter
          text="*congratularmos*"
          delay={70.7}
          cps={24}
          size={80}
          font={SERIFA}
          italic
          weight={800}
          caret={false}
          exitAt={72.2}
        />
        <Typewriter
          text="com Ele."
          delay={71.4}
          cps={20}
          size={80}
          font={SERIFA}
          italic
          weight={800}
          exitAt={72.2}
        />
      </div>
    </>
  );
};

// ------------------------------------------------------------------ composição

export const Edicao: React.FC<CenaProps> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const fim = cena.duracao;
  return (
    <MotionProvider theme="base">
      <AbsoluteFill style={{ background: "#000" }}>
        {t < FIM_FALA ? <Entrevistas /> : null}
        {t < FIM_FALA ? <Lateral /> : null}
        <Encerramento fim={fim} />
        {!naTela(t) && t < FIM_FALA ? (
          <WordCaptions
            words={palavras}
            font={LEGENDA}
            emphasisFont={LEGENDA_DESTAQUE}
            emphasis={destaques}
            maxWords={4}
            linger={0.5}
            y={0.84}
            maxWidth={1500}
          />
        ) : null}
        <SoundCues cues={SFX} />
        {/* vinheta geral */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 85% 80% at 50% 50%, #00000000 60%, #00000099 100%)",
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    </MotionProvider>
  );
};
