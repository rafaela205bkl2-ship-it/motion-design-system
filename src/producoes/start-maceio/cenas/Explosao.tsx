/** Cena 3 — a mala cai, estufa, abre e lança os cartões; o principal avança até a lente. */
import React from "react";
import { AbsoluteFill } from "remotion";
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
  Letreiro,
  Peca,
  useFoto,
} from "../marca";

const IMPACTO = 0.1;
const ABRE = 0.6;
const PARA = 1.8;
const AVANCA = 2.55;
const CORES = [COR.vinho, COR.vinho, COR.azul, COR.ouro];

/** Tampa fechada (casca de cima), com frisos e letreiro. */
const Casca: React.FC<{ readonly estufa: number }> = ({ estufa }) => {
  const { u } = useFoto();
  const h = 128 + estufa * 46;
  return (
    <div
      style={{
        position: "absolute",
        left: u(374),
        top: u(1376 - h),
        width: u(508),
        height: u(h),
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 508 128"
        preserveAspectRatio="none"
        style={{ position: "absolute" }}
      >
        <defs>
          <linearGradient id="casca" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8d1f2c" />
            <stop offset="0.25" stopColor="#6d0f1b" />
            <stop offset="1" stopColor="#38040a" />
          </linearGradient>
          <linearGradient id="lados" x1="0" x2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0.55" />
            <stop offset="0.12" stopColor="#000" stopOpacity="0" />
            <stop offset="0.88" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path d="M0 128V44Q0 0 46 0H462Q508 0 508 44V128Z" fill="url(#casca)" />
        {[92, 200, 308, 416].map((x) => (
          <g key={x}>
            <rect
              x={x - 3}
              y="2"
              width="6"
              height="112"
              fill="#2a0206"
              opacity="0.55"
            />
            <rect
              x={x + 4}
              y="2"
              width="2.5"
              height="112"
              fill="#c4606a"
              opacity="0.35"
            />
          </g>
        ))}
        <path d="M0 128V44Q0 0 46 0H462Q508 0 508 44V128Z" fill="url(#lados)" />
        <rect y="114" width="508" height="5" fill="#1c0104" opacity="0.8" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: u(h * 0.2),
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Letreiro largura={210} cor={COR.ouro} />
      </div>
    </div>
  );
};

/** Tampa aberta, vista de frente (forro escuro). */
const Tampa: React.FC<{ readonly abre: number }> = ({ abre }) => {
  const { u } = useFoto();
  return (
    <svg
      viewBox="0 0 508 372"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        left: u(374),
        top: u(1378 - 372 * abre),
        width: u(508),
        height: u(372 * abre),
      }}
    >
      <defs>
        <linearGradient id="forro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101012" />
          <stop offset="1" stopColor="#2b2a2c" />
        </linearGradient>
      </defs>
      <rect width="508" height="440" rx="52" fill="#3d050c" />
      <rect
        x="4"
        y="4"
        width="500"
        height="440"
        rx="49"
        fill="none"
        stroke="#8d1f2c"
        strokeWidth="5"
      />
      <rect x="15" y="15" width="478" height="440" rx="42" fill="#1c0205" />
      <rect x="24" y="24" width="460" height="440" rx="36" fill="url(#forro)" />
    </svg>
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
          {aberta ? <Tampa abre={abre} /> : null}
          {DENTRO.map(([x, y, r, s, c], i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: u(aberta ? x : 628 + (i - 2.5) * 62),
                top: u(aberta ? y : 1392),
                opacity: aberta || estufa > 0.2 ? 1 : 0,
                transform: `translate(-50%,-50%) rotate(${aberta ? r : (i - 2) * 3}deg) scale(${aberta ? s : 0.3})`,
              }}
            >
              <Cartao cor={c} sombra />
            </div>
          ))}
          {!aberta ? (
            <AbsoluteFill
              style={{
                translate: `0 ${u(-12 * Math.max(0, estufa))}px`,
                rotate: `${treme * 0.12}deg`,
                transformOrigin: `${u(628)}px ${u(1376)}px`,
              }}
            >
              <Casca estufa={estufa} />
            </AbsoluteFill>
          ) : null}
          <Peca src="mala-base.png" x={320} y={1364} w={572} h={132} />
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
