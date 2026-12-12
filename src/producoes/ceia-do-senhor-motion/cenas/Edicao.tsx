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
import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AvatarGroup,
  CardStack3D,
  DustMotes,
  GlassCard,
  KenBurns,
  loadLocalFont,
  MotionProvider,
  ParticleBurst,
  PillButton,
  progressAt,
  Typewriter,
  useLayout,
  WordCaptions,
  type CaptionFont,
  type CaptionWord,
  type ThumbSource,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import {
  DESTAQUES,
  FIM_FALA,
  IMAGENS,
  naTela,
  ROSTOS,
  type Imagem,
} from "../edicao";
import palavrasJson from "../palavras.json";

const SLUG = "ceia-do-senhor-motion";
const img = (n: Imagem) => staticFile(`producoes/${SLUG}/imagens/${n}.jpg`);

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

const Calice: React.FC<{ size: number; color?: string }> = ({
  size,
  color = "#1A120A",
}) => {
  const { px } = useLayout();
  return (
    <svg width={px(size)} height={px(size)} viewBox="0 0 64 64">
      <path
        d="M14 8 H50 C50 26 42 34 32 35 C22 34 14 26 14 8 Z M30 35 H34 V50 H30 Z M20 56 C20 51 26 50 32 50 C38 50 44 51 44 56 Z"
        fill={color}
      />
    </svg>
  );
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

/** Imagem cobrindo um card ou a tela, com zoom lento. */
const Quadro: React.FC<{
  n: Imagem;
  a: number;
  b: number;
  de?: [number, number, number];
  para?: [number, number, number];
  /** Proporção do card (largura/altura); padrão: tela cheia. */
  aspect?: number;
}> = ({ n, a, b, de = [0.5, 0.5, 1], para = [0.5, 0.5, 1.12], aspect }) => {
  const [w, h] = IMAGENS[n];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, Math.max(0, (frame / fps - a) / (b - a)));
  return (
    <KenBurns
      src={img(n)}
      width={w}
      height={h}
      from={{
        x: de[0] + (para[0] - de[0]) * p,
        y: de[1] + (para[1] - de[1]) * p,
        zoom: de[2] + (para[2] - de[2]) * p,
      }}
      duration={1}
      aspect={aspect}
    />
  );
};

const rosto = (k: number, zoom = 4.2): ThumbSource => ({
  src: img("ceia-brinde"),
  x: ROSTOS[k][0],
  y: ROSTOS[k][1],
  zoom,
});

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

const Abertura: React.FC = () => (
  <Em a={0} b={3.65}>
    <Fundo />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: "30%",
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Typewriter
          text="Todas as vezes que é o dia da"
          delay={0.05}
          cps={13}
          size={64}
          align="center"
          exitAt={2.45}
        />
      </div>
    </AbsoluteFill>
    <PillButton
      label="Santa Ceia"
      icon={<Calice size={46} />}
      y={0.52}
      delay={2.5}
      pressAt={3.0}
      flood
      size={52}
      color={OURO}
    />
  </Em>
);

const ListaLembrar: React.FC = () => {
  const { px } = useLayout();
  return (
    <Em a={10.2} b={14.1}>
      <Fundo halo={[0.6, 0.5]} />
      <div style={{ position: "absolute", left: "7%", top: "40%" }}>
        <Typewriter
          text="o dia de *lembrar*"
          delay={10.3}
          cps={24}
          size={58}
          exitAt={13.9}
        />
        <div style={{ height: px(14) }} />
        <Typewriter
          text="e de estar em *comunhão*"
          delay={12.6}
          cps={26}
          size={58}
          caret={false}
          exitAt={13.9}
        />
      </div>
      <CameraMotionBlur shutterAngle={200} samples={6}>
        <AbsoluteFill>
          <CardStack3D
            x={0.66}
            y={0.48}
            width={760}
            rows={[
              {
                title: "Lembrar",
                subtitle: "de Sua morte",
                img: {
                  src: img("crucificado-velazquez"),
                  x: 0.5,
                  y: 0.2,
                  zoom: 1.6,
                },
                tag: "1 Co 11:26",
              },
              {
                title: "Comunhão",
                subtitle: "com a Igreja",
                img: { src: img("ceia-brinde"), x: 0.55, y: 0.45, zoom: 1.2 },
                tag: "At 2:42",
              },
              {
                title: "O pão",
                subtitle: "o corpo dado por vós",
                img: { src: img("ceia-pov"), x: 0.6, y: 0.75, zoom: 1.6 },
                tag: "Lc 22:19",
              },
              {
                title: "O cálice",
                subtitle: "a nova aliança",
                img: { src: img("ceia-pov"), x: 0.28, y: 0.6, zoom: 1.8 },
                tag: "Lc 22:20",
              },
              {
                title: "Memória",
                subtitle: "fazei isto",
                img: { src: img("ceia-leonardo"), x: 0.5, y: 0.42, zoom: 3 },
                tag: "Lc 22:19",
              },
              {
                title: "Promessa",
                subtitle: "até que Ele venha",
                img: { src: img("ceu-martin"), x: 0.5, y: 0.4, zoom: 1.2 },
                tag: "1 Co 11:26",
              },
            ]}
            delay={10.25}
            stagger={0.06}
            scrollFrom={-0.4}
            scrollTo={1}
            scrollAt={[12.3, 12.9]}
            exitAt={13.85}
          />
        </AbsoluteFill>
      </CameraMotionBlur>
    </Em>
  );
};

const Promessa: React.FC = () => {
  const { px } = useLayout();
  return (
    <Em a={31.8} b={37.7}>
      <AbsoluteFill style={{ background: "#0C0907" }} />
      <AbsoluteFill style={{ opacity: 0.35, filter: `blur(${px(6)}px)` }}>
        <Quadro
          n="ceu-martin"
          a={31.8}
          b={37.7}
          de={[0.3, 0.45, 1.05]}
          para={[0.6, 0.45, 1.15]}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, #0C0907F2 0%, #0C0907AA 45%, #0C090755 100%)",
        }}
      />
      <DustMotes count={60} size={6} opacity={0.5} />
      <GlassCard
        width={780}
        height={439}
        x={0.71}
        y={0.5}
        tiltY={-14}
        tiltX={4}
        delay={31.9}
        fromRotate={75}
        exitAt={37.5}
        radius={34}
      >
        <Quadro
          aspect={780 / 439}
          n="ceia-brinde"
          a={31.9}
          b={37.7}
          de={[0.6, 0.45, 1.05]}
          para={[0.64, 0.4, 1.25]}
        />
      </GlassCard>
      <div
        style={{ position: "absolute", left: "6%", top: "28%", width: "44%" }}
      >
        <Rotulo>UMA PROMESSA GLORIOSA</Rotulo>
        <div style={{ height: px(22) }} />
        <Typewriter
          text="um dia"
          delay={34.0}
          cps={20}
          size={56}
          caret={false}
          exitAt={37.5}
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
          exitAt={37.5}
        />
        <Typewriter
          text="na *eternidade*."
          delay={36.1}
          cps={24}
          size={96}
          font={SERIFA}
          italic
          weight={800}
          exitAt={37.5}
        />
      </div>
      <ParticleBurst
        at={36.5}
        x={0.66}
        y={0.5}
        check={false}
        count={90}
        radius={620}
      />
    </Em>
  );
};

const Ordenanca: React.FC = () => {
  const { px } = useLayout();
  return (
    <Em a={45.3} b={54.1}>
      <Fundo />
      <div
        style={{
          position: "absolute",
          left: px(0),
          right: px(0),
          top: "26%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: px(18),
        }}
      >
        <Typewriter
          text="A Ceia do Senhor não é um ~evento~"
          delay={45.3}
          cps={26}
          size={72}
          align="center"
          caret={false}
          strikeAt={46.95}
          exitAt={51.1}
          maxWidth={1600}
        />
        <Typewriter
          text="é uma *ordenança*"
          delay={47.5}
          cps={14}
          size={140}
          font={SERIFA}
          italic
          weight={800}
          align="center"
          exitAt={51.1}
          maxWidth={1600}
        />
        <Typewriter
          text="que Cristo deixou."
          delay={49.9}
          cps={22}
          size={52}
          align="center"
          caret={false}
          exitAt={51.1}
        />
      </div>
      <ParticleBurst
        at={51.3}
        x={0.5}
        y={0.46}
        label="praticada pela Igreja"
        count={80}
        radius={520}
      />
      <PillButton
        label="de maneira regular"
        outline
        y={0.7}
        delay={53.0}
        exitAt={54.0}
        size={36}
        color={OURO}
      />
    </Em>
  );
};

const SofreuMorreuVida: React.FC = () => {
  const cartas: {
    n: Imagem;
    a: number;
    b: number;
    palavra: string;
    x: number;
    y: number;
  }[] = [
    {
      n: "getsemani-bloch",
      a: 54.1,
      b: 57.25,
      palavra: "sofreu",
      x: 0.45,
      y: 0.6,
    },
    {
      n: "crucificado-velazquez",
      a: 57.25,
      b: 58.95,
      palavra: "morreu",
      x: 0.5,
      y: 0.3,
    },
    {
      n: "ressurreicao-bloch",
      a: 58.95,
      b: 60.5,
      palavra: "vida.",
      x: 0.5,
      y: 0.3,
    },
  ];
  return (
    <Em a={54.1} b={60.5}>
      <Fundo halo={[0.66, 0.5]} />
      {cartas.map((c) => (
        <Em key={c.n} a={c.a} b={c.b}>
          <GlassCard
            width={520}
            height={700}
            x={0.68}
            y={0.5}
            tiltY={-10}
            delay={c.a}
            fromRotate={0}
            fromZ={-900}
            style={{
              filter:
                c.n === "getsemani-bloch"
                  ? "sepia(0.8) contrast(1.2)"
                  : undefined,
            }}
          >
            <Quadro
              aspect={520 / 700}
              n={c.n}
              a={c.a}
              b={c.b}
              de={[c.x, c.y, c.n === "getsemani-bloch" ? 1.45 : 1.05]}
              para={[c.x, c.y, c.n === "getsemani-bloch" ? 1.7 : 1.3]}
            />
          </GlassCard>
          <div style={{ position: "absolute", left: "8%", top: "36%" }}>
            <Rotulo>
              {c.n === "getsemani-bloch"
                ? "ELE"
                : c.n === "crucificado-velazquez"
                  ? "E"
                  : "PARA NOS DAR A"}
            </Rotulo>
            <Typewriter
              text={`*${c.palavra}*`}
              delay={c.a + 0.1}
              cps={14}
              size={170}
              font={SERIFA}
              italic
              weight={800}
              caret={false}
            />
          </div>
        </Em>
      ))}
      <ParticleBurst
        at={59.15}
        x={0.68}
        y={0.5}
        check={false}
        count={100}
        radius={700}
        color={CREME}
      />
    </Em>
  );
};

const Reunidos: React.FC = () => (
  <Em a={68.5} b={72.3}>
    <AbsoluteFill style={{ filter: "brightness(0.8)" }}>
      <Quadro
        n="ceia-pov"
        a={68.5}
        b={72.3}
        de={[0.5, 0.45, 1.02]}
        para={[0.5, 0.35, 1.25]}
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: "linear-gradient(0deg, #0C0907E6 0%, #0C090700 55%)",
      }}
    />
    <AvatarGroup
      avatars={[0, 1, 2, 3, 4, 5].map((k) => rosto(k))}
      count="todas as vezes"
      x={0.27}
      y={0.62}
      size={70}
      delay={69.0}
    />
    <div style={{ position: "absolute", left: "6%", top: "72%" }}>
      <Typewriter
        text="nos reunimos para *congratularmos* com Ele."
        delay={69.9}
        cps={30}
        size={54}
      />
    </div>
  </Em>
);

const Gratidao: React.FC = () => {
  const { px } = useLayout();
  return (
    <Em a={90.5} b={FIM_FALA}>
      <Quadro
        n="ceia-brinde"
        a={90.5}
        b={FIM_FALA}
        de={[0.62, 0.42, 1.05]}
        para={[0.64, 0.38, 1.25]}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, #0C0907EE 0%, #0C090799 40%, #0C090700 70%)",
        }}
      />
      <div
        style={{ position: "absolute", left: "6%", top: "34%", width: "50%" }}
      >
        <Typewriter
          text="daquilo que Ele fez por nós,"
          delay={90.5}
          cps={26}
          size={52}
          caret={false}
        />
        <div style={{ height: px(18) }} />
        <Typewriter
          text="vivendo em"
          delay={92.2}
          cps={20}
          size={92}
          font={SERIFA}
          italic
          weight={800}
          caret={false}
        />
        <Typewriter
          text="*gratidão*."
          delay={93.3}
          cps={14}
          size={130}
          font={SERIFA}
          italic
          weight={800}
        />
      </div>
    </Em>
  );
};

const Encerramento: React.FC<{ fim: number }> = ({ fim }) => {
  const { px } = useLayout();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const a = FIM_FALA;
  const logo = progressAt(frame, fps, a + 0.2, 0.5, "enterStrong");
  const nome = progressAt(frame, fps, a + 0.9, 0.5, "enterStrong");
  const fade = interpolate(t, [fim - 0.6, fim], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Em a={a} b={fim}>
      <AbsoluteFill style={{ opacity: fade }}>
        <Fundo />
        <ParticleBurst
          at={a + 0.15}
          x={0.5}
          y={0.42}
          check={false}
          count={110}
          radius={680}
        />
        <div
          style={{
            position: "absolute",
            left: px(0),
            right: px(0),
            top: "34%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: px(30),
          }}
        >
          <div
            style={{
              width: px(130),
              height: px(130),
              borderRadius: px(9999),
              background: OURO,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              boxShadow: `0 0 ${px(80)}px ${OURO}88`,
              transform: `scale(${logo}) rotate(${(1 - logo) * -90}deg)`,
            }}
          >
            <Calice size={84} />
          </div>
          <div style={{ overflow: "hidden", width: px(720 * nome) }}>
            <div
              style={{
                fontFamily: SERIFA,
                fontStyle: "italic",
                fontWeight: 800,
                fontSize: px(120),
                color: CREME,
                whiteSpace: "nowrap",
                transform: `translateX(${-60 * (1 - nome)}px)`,
              }}
            >
              Ceia do Senhor
            </div>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: px(0),
            right: px(0),
            top: "62%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: px(18),
          }}
        >
          <Typewriter
            text="Fazei isto em *memória* de mim."
            delay={a + 1.7}
            cps={26}
            size={56}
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

      {/* 18,9–21,6: alegria e fortalecimento */}
      <PillButton
        label="Alegria"
        outline
        x={0.2}
        y={0.36}
        delay={18.85}
        exitAt={21.8}
        size={40}
      />
      <PillButton
        label="Fortalecimento"
        x={0.25}
        y={0.5}
        delay={19.45}
        pressAt={20.0}
        exitAt={21.8}
        size={40}
      />

      {/* 22,9–26,0: o calor da Igreja, comunhão dos irmãos */}
      <AvatarGroup
        avatars={[1, 2, 3, 4, 5, 6, 7].map((k) => rosto(k))}
        count="+ irmãos"
        x={0.25}
        y={0.42}
        delay={22.9}
        exitAt={26.0}
      />
      <PillButton
        label="comunhão"
        outline
        x={0.25}
        y={0.56}
        delay={24.95}
        exitAt={26.0}
        size={34}
      />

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

      {/* 37,8–42,8: alegria, comunhão, intimidade */}
      <PillButton
        label="Alegria"
        outline
        x={0.2}
        y={0.3}
        delay={37.8}
        exitAt={42.8}
        size={38}
      />
      <PillButton
        label="Comunhão"
        outline
        x={0.24}
        y={0.43}
        delay={38.55}
        exitAt={42.8}
        size={38}
      />
      <PillButton
        label="Intimidade"
        x={0.2}
        y={0.56}
        delay={40.5}
        pressAt={40.9}
        exitAt={42.8}
        size={38}
      />

      {/* 43,1–45,2: Cristo, a cabeça da Igreja */}
      <GlassCard
        width={420}
        height={520}
        x={0.21}
        y={0.46}
        delay={43.1}
        exitAt={45.1}
        tiltY={14}
      >
        <div style={{ position: "absolute", inset: 0 }}>
          <Quadro
            aspect={420 / 520}
            n="ceia-leonardo"
            a={43.1}
            b={45.3}
            de={[0.5, 0.5, 1.5]}
            para={[0.5, 0.48, 1.75]}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: px(0),
            right: px(0),
            bottom: px(0),
            padding: `${px(70)}px ${px(28)}px ${px(26)}px`,
            background: "linear-gradient(0deg, #0C0907F2 20%, #0C090700 100%)",
          }}
        >
          <Rotulo size={18}>CRISTO</Rotulo>
          <div
            style={{
              fontFamily: SERIFA,
              fontStyle: "italic",
              fontWeight: 800,
              fontSize: px(52),
              color: CREME,
            }}
          >
            a cabeça da Igreja
          </div>
        </div>
      </GlassCard>

      {/* 61,4–66,0: como a palavra diz — lembrar do sacrifício */}
      <GlassCard
        width={660}
        height={300}
        x={0.25}
        y={0.38}
        delay={61.4}
        exitAt={66.0}
        tiltY={12}
        tiltX={6}
      >
        <div style={{ position: "absolute", inset: 0 }}>
          <Quadro
            aspect={660 / 300}
            n="biblia-lucas22"
            a={61.4}
            b={66}
            de={[0.74, 0.5, 1.0]}
            para={[0.76, 0.5, 1.12]}
          />
        </div>
      </GlassCard>
      <div style={{ position: "absolute", left: "6.5%", top: "58%" }}>
        <Typewriter
          text="lembrar do *sacrifício*"
          delay={62.75}
          cps={24}
          size={56}
          exitAt={66.0}
        />
      </div>
      <ParticleBurst
        at={67.6}
        x={0.22}
        y={0.45}
        check={false}
        count={50}
        radius={300}
      />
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

      {/* 75,9–80,2: a nossa última Ceia do Ano */}
      <GlassCard
        width={600}
        height={190}
        x={0.25}
        y={0.36}
        delay={75.9}
        exitAt={80.2}
        tiltY={10}
        fromRotate={-60}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: px(26),
            padding: `${px(34)}px ${px(34)}px`,
          }}
        >
          <div
            style={{
              width: px(110),
              height: px(110),
              borderRadius: px(26),
              background: OURO,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            <Calice size={70} />
          </div>
          <div>
            <Rotulo size={18}>DEZEMBRO · 2026</Rotulo>
            <div
              style={{
                fontFamily: SERIFA,
                fontStyle: "italic",
                fontWeight: 800,
                fontSize: px(50),
                color: CREME,
                lineHeight: 1.05,
              }}
            >
              Última Ceia do Ano
            </div>
          </div>
        </div>
      </GlassCard>
      <PillButton
        label="Não perca este momento"
        x={0.25}
        y={0.56}
        delay={77.0}
        pressAt={79.1}
        exitAt={80.2}
        size={34}
      />
      <ParticleBurst
        at={79.2}
        x={0.25}
        y={0.56}
        check={false}
        count={40}
        radius={260}
      />

      {/* 84,6–90,4: celebrar, agradecer, fazer memória */}
      <div style={{ position: "absolute", left: "6%", top: "20%" }}>
        <Typewriter
          text="com propósitos *nítidos*:"
          delay={84.5}
          cps={26}
          size={46}
          caret={false}
          exitAt={90.3}
        />
      </div>
      <CardStack3D
        x={0.25}
        y={0.42}
        width={560}
        rowHeight={100}
        rotateX={10}
        rotateY={16}
        rows={[
          {
            title: "Celebrar",
            subtitle: "o Senhor",
            img: { src: img("ressurreicao-bloch"), x: 0.5, y: 0.2, zoom: 1.5 },
            tag: "✓",
          },
          {
            title: "Agradecer",
            subtitle: "o Senhor",
            img: { src: img("emaus-rembrandt"), x: 0.42, y: 0.6, zoom: 2 },
            tag: "✓",
          },
          {
            title: "Fazer memória",
            subtitle: "do que Ele fez",
            img: { src: img("ceia-leonardo"), x: 0.5, y: 0.42, zoom: 3 },
            tag: "✓",
            active: true,
          },
        ]}
        delay={86.6}
        stagger={1.3}
        exitAt={90.3}
      />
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
        {!naTela(t) && t < FIM_FALA ? <Lateral /> : null}
        <Abertura />
        <ListaLembrar />
        <Promessa />
        <Ordenanca />
        <SofreuMorreuVida />
        <Reunidos />
        <Gratidao />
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
