/** Cena 3 — a mala cai, estufa, abre e lança os cartões; o principal avança até a lente. */
import React from "react";
import { AbsoluteFill, Img } from "remotion";
import {
  BurstField,
  MotionProvider,
  overshootProgress,
  progressAt,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import {
  COR,
  Cartao,
  CartaoPrincipal,
  DESIGN,
  Peca,
  img,
  useFoto,
} from "../marca";

const IMPACTO = 0.1;
const ABRE = 0.6;
const PARA = 1.8;
const AVANCA = 2.55;
const CORES = [COR.vinho, COR.vinho, COR.azul, COR.ouro];

/** Mala da imagem 2 (580×324), girada para apoiar a base na horizontal. */
const MALA = { x: 338, y: 1202, w: 580, h: 324, giro: -10.5 };
const ZIPER =
  "60,136 94,146 164,160 264,183 364,204 454,220 499,223 534,207 567,171";

/** A mala da foto: fechada, a casca de cima se solta no zíper; aberta, sobra a base. */
const Mala: React.FC<{
  readonly folga: number;
  readonly abre: number;
  readonly aberta: boolean;
  readonly children: React.ReactNode;
}> = ({ folga, abre, aberta, children }) => {
  const { u } = useFoto();
  const quadro: React.CSSProperties = {
    position: "absolute",
    left: u(MALA.x),
    top: u(MALA.y),
    width: u(MALA.w),
    height: u(MALA.h),
    rotate: `${MALA.giro}deg`,
  };
  const some = Math.min(1, abre * 2.4);
  return (
    <>
      {aberta ? (
        <>
          <Peca
            src="mala-tampa.png"
            x={454}
            y={1332 - 368 * abre}
            w={448}
            h={368 * abre}
          />
          <div style={quadro}>
            <svg viewBox="0 0 580 324" width="100%" height="100%">
              <defs>
                <linearGradient id="fundo-mala" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#1d1b1d" />
                  <stop offset="1" stopColor="#070607" />
                </linearGradient>
              </defs>
              <polygon
                points="61,140 499,226 566,174 128,88"
                fill="url(#fundo-mala)"
                stroke="#4c0b16"
                strokeWidth="5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      ) : null}
      {children}
      <div style={quadro}>
        {!aberta && folga > 0.3 ? (
          <svg
            viewBox="0 0 580 324"
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              overflow: "visible",
            }}
          >
            <g
              transform={`translate(0 ${-folga / 2})`}
              fill="none"
              strokeLinejoin="round"
            >
              <polyline
                points={ZIPER}
                stroke="#0d0406"
                strokeWidth={folga + 5}
              />
              <polyline
                points={ZIPER}
                stroke="#e9e2d3"
                strokeWidth={folga * 0.3}
                strokeDasharray="58 9 34 22 71 13"
              />
              <polyline
                points={ZIPER}
                stroke="#c9bfae"
                strokeWidth={folga * 0.16}
                strokeDasharray="31 17 66 8"
                transform={`translate(0 ${folga * 0.3})`}
              />
            </g>
          </svg>
        ) : null}
        <Img
          src={img("mala-baixo.png")}
          style={{ position: "absolute", width: "100%", height: "100%" }}
        />
        {some < 1 ? (
          <Img
            src={img("mala-cima.png")}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              transformOrigin: "50% 45%",
              transform: `translateY(${u(-folga - some * 210)}px) scaleY(${1 + folga * 0.004 - some * 0.8})`,
            }}
          />
        ) : null}
      </div>
    </>
  );
};

/** Cartões que ficam dentro da mala: [x, y, giro, escala, cor]. */
const DENTRO: [number, number, number, number, string][] = [
  [430, 1330, -62, 0.42, COR.azul],
  [520, 1322, -100, 0.46, COR.ouro],
  [740, 1322, -74, 0.46, COR.vinho],
  [640, 1332, -84, 0.44, COR.azul],
  [820, 1338, -34, 0.44, COR.vinho],
  [450, 1350, 24, 0.4, COR.vinho],
];

export const Explosao = ({ tema }: CenaProps) => {
  const { u, t } = useFoto();
  const queda = progressAt(t, 1, 0, IMPACTO, (x) => x * x);
  const aberta = t >= ABRE;
  const pos = t - IMPACTO;
  const amassa = pos >= 0 ? 0.13 * Math.exp(-pos * 12) * Math.cos(pos * 34) : 0;
  const estufa =
    progressAt(t, 1, 0.25, 0.27, "enterSoft") -
    progressAt(t, 1, 0.52, 0.08, "exit") * 1.35;
  const treme =
    t > 0.22 && !aberta
      ? Math.sin(t * 150) * 2.6 * progressAt(t, 1, 0.22, 0.3)
      : 0;
  const abre = overshootProgress({
    frame: (t - ABRE) * 30,
    fps: 30,
    durationInFrames: 9,
    amount: 0.05,
  });
  // abalo de câmera no impacto e na abertura
  const abalo = [IMPACTO, ABRE].reduce(
    (a, x, i) =>
      a +
      (t >= x
        ? Math.cos((t - x) * 62) * Math.exp(-(t - x) * 9) * (i ? 1 : 0.6)
        : 0),
    0,
  );
  // cartão principal
  const sobe = progressAt(t, 1, ABRE + 0.12, PARA - ABRE - 0.12, "enter");
  const avanca = progressAt(t, 1, AVANCA, 3 - AVANCA, "exit");
  const giroY =
    (1 - progressAt(t, 1, ABRE + 0.12, PARA - ABRE - 0.12, "enter")) * 360;
  const deriva = Math.max(0, t - PARA) * 1.4;
  const cena = (i: number) => (
    <div style={{ opacity: 1 }}>
      <Cartao cor={CORES[i % CORES.length]} />
    </div>
  );
  return (
    <MotionProvider theme={tema}>
      <AbsoluteFill
        style={{
          scale: String(1.03 + t * 0.01),
          translate: `${abalo * 0.25}% ${abalo * 0.6}%`,
          transformOrigin: "50% 65%",
        }}
      >
        <Peca src="saguao.jpg" x={0} y={0} w={1125} h={2000} />
        <div
          style={{
            position: "absolute",
            left: u(330),
            top: u(1474),
            width: u(590),
            height: u(34),
            borderRadius: "50%",
            background: "#000",
            opacity: 0.75 * queda,
            filter: `blur(${u(10)}px)`,
          }}
        />
        {/* cartões caindo atrás da mala */}
        <BurstField
          renderItem={cena}
          count={26}
          origin={[628 * DESIGN, 1320 * DESIGN]}
          delay={ABRE}
          scale={[0.16, 0.34]}
          spread={[560, 1050]}
          gravity={560}
          seed="longe"
          blur={0}
        />
        <AbsoluteFill
          style={{
            translate: `${u(treme)}px ${u(-520 * (1 - queda))}px`,
            scale: `${1 + amassa * 0.5} ${1 - amassa}`,
            transformOrigin: `${u(628)}px ${u(1488)}px`,
          }}
        >
          <Mala
            folga={Math.max(0, estufa) * 17}
            abre={Math.max(0, abre)}
            aberta={aberta}
          >
            {(aberta ? DENTRO : []).map(([x, y, r, s, c], i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: u(x + 40),
                  top: u(y),
                  transform: `translate(-50%,-50%) rotate(${r}deg) scale(${s})`,
                }}
              >
                <Cartao cor={c} sombra />
              </div>
            ))}
          </Mala>
        </AbsoluteFill>
        {/* cartões que pousam no piso */}
        <BurstField
          renderItem={cena}
          count={22}
          origin={[628 * DESIGN, 1300 * DESIGN]}
          delay={ABRE}
          scale={[0.3, 0.44]}
          spread={[680, 820]}
          gravity={1500}
          floor={[1800 * DESIGN, 1960 * DESIGN]}
          seed="piso"
          blur={0}
        />
        {t > ABRE + 0.12 ? (
          <div
            style={{
              position: "absolute",
              left: u(628 - 24 * sobe - 42 * avanca),
              top: u(1300 - 365 * sobe + 65 * avanca),
              transform: `translate(-50%,-50%) perspective(${u(1800)}px) rotateY(${giroY}deg) scaleX(${Math.cos((giroY * Math.PI) / 180) < 0 ? -1 : 1}) rotate(${(11 + deriva) * (1 - avanca)}deg) scale(${0.16 + 0.87 * sobe + avanca * 2.6})`,
              filter: `drop-shadow(0 ${u(18)}px ${u(22)}px rgba(20,8,5,0.4))`,
            }}
          >
            <CartaoPrincipal />
          </div>
        ) : null}
        {/* poucos cartões passando perto da lente */}
        <BurstField
          renderItem={cena}
          count={9}
          origin={[628 * DESIGN, 1320 * DESIGN]}
          delay={ABRE}
          scale={[0.5, 0.95]}
          spread={[1500, 1700]}
          gravity={1100}
          seed="perto"
          blur={7}
        />
      </AbsoluteFill>
    </MotionProvider>
  );
};
