/**
 * Cenas com objetos 3D reais (three.js) da produção ceia-do-senhor-motion.
 *
 * Inspiração (padrões, sem copiar marcas):
 * - ref-002: produto herói que cai com peso e pousa, texto em padrão atrás
 *   do objeto, anéis concêntricos no pouso;
 * - ref-001: blocos 3D brilhantes flutuando ao redor do assunto;
 * - ref3 (Drive): câmera sempre em movimento, partículas, botão que inunda.
 */
import React from "react";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Bread3D,
  Chalice3D,
  Cross3D,
  KineticType,
  Stage3D,
  Tile3D,
  Typewriter,
  useLayout,
  type SoundCue,
} from "../../../motion";

const OURO = "#E8B04B";
const SERIFA = "Playfair Display";

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const faixa = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
/** Entrada com sobra (back-out), ~7% como em ref-002. */
const backOut = (x: number) => {
  const c = 1.2;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
};

const Mostra: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({
  a,
  b,
  children,
}) => {
  const t = useT();
  return t >= a && t < b ? <>{children}</> : null;
};

/** Anéis concêntricos dourados a partir de um ponto (pouso do objeto). */
const Aneis: React.FC<{ at: number; x: number; y: number; n?: number }> = ({
  at,
  x,
  y,
  n = 3,
}) => {
  const t = useT();
  const { px } = useLayout();
  if (t < at || t > at + 1.6) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const p = faixa(t, at + i * 0.12, at + i * 0.12 + 1.1);
        if (p <= 0 || p >= 1) return null;
        const r = px(120 + 700 * easeOut(p));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              width: r * 2,
              height: r * 0.7,
              marginLeft: -r,
              marginTop: -r * 0.35,
              borderRadius: "50%",
              border: `${px(3 - i * 0.6)}px solid ${OURO}`,
              opacity: (1 - p) * 0.8,
            }}
          />
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ abertura

/** 0–3,65 s: cálice cai com peso, pousa, gira; texto em padrão atrás. */
export const AberturaCalice: React.FC = () => {
  const t = useT();
  const queda = faixa(t, 0.08, 0.55);
  const y0 = 4.2;
  const pouso = -0.3;
  // queda acelerada; depois um quique pequeno
  const quique = t > 0.55 ? Math.sin(faixa(t, 0.55, 0.85) * Math.PI) * 0.12 : 0;
  const y = t < 0.55 ? y0 + (pouso - y0) * queda * queda : pouso + quique;
  const amassa =
    t > 0.55 ? 1 - 0.08 * Math.sin(faixa(t, 0.55, 0.72) * Math.PI) : 1;
  // ao surgir o botão, o cálice sobe e encolhe um pouco
  const sobe = easeInOut(faixa(t, 2.35, 2.9));
  const giro = t * 1.1 + (1 - queda) * 2;
  const cam = 8 - 0.6 * faixa(t, 0, 3.6);
  return (
    <AbsoluteFill>
      <KineticType
        text="SANTA CEIA"
        rows={8}
        size={150}
        speed={70}
        angle={-8}
        color={OURO}
        opacity={0.09}
        delay={0.3}
      />
      <Stage3D
        camera={[0.25 * Math.sin(t * 0.8), 0.15, cam]}
        lookAt={[0, 0, 0]}
      >
        <group scale={[1 / Math.sqrt(amassa), amassa, 1 / Math.sqrt(amassa)]}>
          <Chalice3D
            position={[0, y + sobe * 0.35, 0]}
            rotation={[0.12 - 0.12 * queda, giro, 0.05 * Math.sin(t * 2)]}
            scale={0.85 - 0.2 * sobe}
          />
        </group>
      </Stage3D>
      <Aneis at={0.55} x={0.5} y={0.76} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ virtudes

const VIRTUDES: { label: string; at: number; x: number; y: number }[] = [
  { label: "Alegria", at: 37.8, x: -2.35, y: 1.0 },
  { label: "Comunhão", at: 38.55, x: -1.95, y: 0.1 },
  { label: "Intimidade", at: 40.5, x: -2.3, y: -0.8 },
];

/** 37,8–42,8 s: blocos 3D dourados flutuando à esquerda de quem fala. */
export const Virtudes3D: React.FC = () => {
  const t = useT();
  const sai = faixa(t, 42.45, 42.8);
  return (
    <Mostra a={37.75} b={42.8}>
      <Stage3D camera={[0, 0, 8]} intensity={1.1}>
        {VIRTUDES.map((v, i) => {
          const p = faixa(t, v.at, v.at + 0.55);
          if (p <= 0) return null;
          const e = backOut(p);
          const flutua = Math.sin(t * 1.6 + i * 1.7) * 0.07;
          return (
            <Tile3D
              key={v.label}
              label={v.label}
              width={2.3}
              height={0.66}
              position={[v.x, v.y + flutua - sai * 0.4, -3 * (1 - e) - sai * 2]}
              rotation={[
                (1 - e) * -1.6 + 0.12 * Math.sin(t * 1.1 + i),
                0.35 + 0.18 * Math.sin(t * 0.9 + i * 2),
                (1 - e) * 0.4,
              ]}
              scale={Math.max(0.001, 0.78 * e * (1 - sai))}
            />
          );
        })}
      </Stage3D>
    </Mostra>
  );
};

/** 43,1–45,2 s: "Cristo, a cabeça da Igreja" (texto apenas). */
export const Cabeca: React.FC = () => (
  <Mostra a={43.1} b={45.2}>
    <div style={{ position: "absolute", left: "6.5%", top: "36%" }}>
      <Typewriter
        text="Cristo,"
        delay={43.15}
        cps={18}
        size={56}
        caret={false}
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
  </Mostra>
);

// ------------------------------------------------------------------ ordenança

/** 45,3–54,1 s: pão e cálice girando na mesa, câmera orbitando devagar. */
export const MesaOrdenanca: React.FC = () => {
  const t = useT();
  const a = 45.3;
  const entra = easeOut(faixa(t, a, a + 0.9));
  const orbita = (t - a) * 0.07;
  return (
    <Mostra a={a} b={54.1}>
      <Stage3D
        camera={[
          Math.sin(orbita) * 2,
          0.6 + 0.2 * Math.sin(t * 0.4),
          8 + Math.cos(orbita),
        ]}
        lookAt={[0, -0.6, 0]}
      >
        <Chalice3D
          position={[2.6, -1.05 - (1 - entra) * 2, 0]}
          rotation={[0.1, t * 0.6, 0]}
          scale={0.5}
        />
        <Bread3D
          position={[-2.6, -1.45 - (1 - entra) * 2, 0.2]}
          rotation={[0.35, -t * 0.4, 0.05]}
          scale={0.62}
        />
      </Stage3D>
    </Mostra>
  );
};

// ------------------------------------------------------------------ cruz

const PALAVRAS: { a: number; b: number; rotulo: string; palavra: string }[] = [
  { a: 54.1, b: 57.25, rotulo: "ELE", palavra: "sofreu" },
  { a: 57.25, b: 58.95, rotulo: "E", palavra: "morreu" },
  { a: 58.95, b: 60.5, rotulo: "PARA NOS DAR A", palavra: "vida." },
];

/** 54,1–60,5 s: cruz 3D — sombra no sofrimento, escuridão, luz na vida. */
export const Cruz3D: React.FC = () => {
  const t = useT();
  const { px } = useLayout();
  const a = 54.1;
  const entra = easeOut(faixa(t, a, a + 1.0));
  const morte = faixa(t, 57.25, 57.7);
  const vida = easeOut(faixa(t, 58.95, 59.6));
  const luz = 0.85 - 0.5 * morte * (1 - vida) + 1.2 * vida;
  const rotY = -0.7 + 0.5 * easeInOut(faixa(t, a, 57.25)) + 0.2 * morte;
  return (
    <Mostra a={a} b={60.5}>
      {/* raios atrás da cruz na ressurreição */}
      <AbsoluteFill
        style={{
          opacity: vida,
          background: `radial-gradient(circle at 66% 48%, #FFE3A0CC 0%, #E8B04B55 18%, #0C090700 45%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: vida * 0.5,
          background: `repeating-conic-gradient(from ${t * 12}deg at 66% 48%, #FFE3A022 0deg 4deg, #00000000 4deg 14deg)`,
          maskImage: "radial-gradient(circle at 66% 48%, #000 0%, #0000 55%)",
        }}
      />
      <Stage3D
        camera={[0, 0.1, 9.2 - 1.2 * faixa(t, a, 60.5)]}
        keyColor={vida > 0 ? "#FFE6B0" : "#FF8A5A"}
        intensity={luz}
      >
        <Cross3D
          position={[1.75, -0.05 + (1 - entra) * -3 + vida * 0.15, 0]}
          rotation={[0.05, rotY, 0.02 * Math.sin(t)]}
          scale={0.78}
          material={vida > 0.02 ? "ouro" : "madeira"}
          glow={vida * 0.6}
        />
      </Stage3D>
      {PALAVRAS.map((w) => (
        <Mostra key={w.palavra} a={w.a} b={w.b}>
          <div style={{ position: "absolute", left: "8%", top: "36%" }}>
            <div
              style={{
                fontFamily: "Archivo Expanded",
                fontWeight: 900,
                fontSize: px(22),
                letterSpacing: px(4),
                color: OURO,
              }}
            >
              {w.rotulo}
            </div>
            <Typewriter
              text={`*${w.palavra}*`}
              delay={w.a + 0.1}
              cps={14}
              size={170}
              font={SERIFA}
              italic
              weight={800}
              caret={false}
            />
          </div>
        </Mostra>
      ))}
    </Mostra>
  );
};

// ------------------------------------------------------------------ logo

/** Cálice 3D do encerramento, girando acima da assinatura. */
export const LogoCalice: React.FC<{ a: number; fim: number }> = ({
  a,
  fim,
}) => {
  const t = useT();
  const p = faixa(t, a + 0.15, a + 0.75);
  const e = p > 0 ? backOut(p) : 0;
  const sai = faixa(t, fim - 0.6, fim);
  return (
    <Mostra a={a} b={fim}>
      <AbsoluteFill style={{ opacity: 1 - sai }}>
        <Stage3D camera={[0, 0.2, 8]} intensity={1.15}>
          <Chalice3D
            position={[0, 0.78, 0]}
            rotation={[0.15, (t - a) * 1.3 + (1 - e) * 3, 0]}
            scale={Math.max(0.001, 0.42 * e)}
          />
        </Stage3D>
      </AbsoluteFill>
    </Mostra>
  );
};

// ------------------------------------------------------------------ efeitos sonoros

const sfx = (n: string) => staticFile(`producoes/_sfx/${n}.wav`);
const c = (
  n: string,
  at: number,
  volume: number,
  duration?: number,
): SoundCue => ({ src: sfx(n), at, volume, duration });

/** Deixas de efeitos sonoros, sincronizadas aos eventos de motion. */
export const SFX: SoundCue[] = [
  // abertura
  c("whoosh-grave", 0.05, 0.6),
  c("impacto", 0.52, 0.75),
  c("digitacao", 0.1, 0.3, 2.2),
  c("pop", 2.5, 0.55),
  c("clique", 3.0, 0.7),
  c("whoosh", 3.0, 0.55),
  c("whoosh-curto", 3.55, 0.4),
  // dia separado
  c("whoosh-curto", 6.2, 0.45),
  c("digitacao", 7.1, 0.22, 1.4),
  // lista 3D
  c("whoosh", 10.15, 0.55),
  c("digitacao", 10.3, 0.25, 0.8),
  c("cartas", 12.3, 0.55),
  c("digitacao", 12.6, 0.22, 1.0),
  c("whoosh-curto", 13.85, 0.45),
  // visão futura
  c("digitacao", 28.4, 0.22, 1.0),
  c("digitacao", 30.05, 0.22, 0.8),
  // promessa
  c("whoosh-grave", 31.75, 0.55),
  c("whoosh", 31.9, 0.4),
  c("digitacao", 34.0, 0.22, 2.4),
  c("brilho", 36.45, 0.55),
  c("whoosh-curto", 37.6, 0.4),
  // virtudes 3D
  c("pop", 37.8, 0.5),
  c("pop", 38.55, 0.5),
  c("pop", 40.5, 0.5),
  c("whoosh-curto", 42.45, 0.35),
  c("digitacao", 43.15, 0.22, 1.2),
  // ordenança
  c("whoosh", 45.25, 0.5),
  c("digitacao", 45.3, 0.28, 1.3),
  c("risco", 46.9, 0.6),
  c("digitacao", 47.5, 0.25, 1.2),
  c("digitacao", 49.9, 0.22, 0.9),
  c("impacto", 51.25, 0.45),
  c("brilho", 51.3, 0.45),
  c("pop", 53.0, 0.45),
  // cruz
  c("whoosh-grave", 54.05, 0.6),
  c("drone", 54.1, 0.45, 6.4),
  c("impacto", 57.25, 0.6),
  c("reverso", 57.6, 0.5, 1.35),
  c("impacto", 58.95, 0.55),
  c("sino", 58.95, 0.5),
  c("brilho", 59.0, 0.55),
  c("whoosh-curto", 60.4, 0.35),
  // sacrifício, precioso
  c("digitacao", 62.75, 0.22, 1.0),
  c("brilho", 67.45, 0.45),
  // nos reunimos
  c("whoosh", 68.45, 0.45),
  c("pop", 69.0, 0.4),
  c("digitacao", 69.9, 0.22, 1.4),
  c("whoosh-curto", 72.2, 0.35),
  // encerramento
  c("reverso", 93.0, 0.45, 1.3),
  c("impacto", 94.3, 0.65),
  c("brilho", 94.45, 0.5),
  c("whoosh-curto", 95.1, 0.45),
  c("digitacao", 96.0, 0.25, 1.2),
  c("sino", 97.3, 0.45),
];
