/** Identidade da produção: paleta, letreiro gótico, emblema e cartão de embarque. */
import { loadFont } from "@remotion/google-fonts/RobotoCondensed";
import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../../motion";

export const { fontFamily: FONTE } = loadFont("normal", {
  weights: ["500", "700"],
  subsets: ["latin", "latin-ext"],
});

export const COR = {
  vinho: "#4e0000",
  azul: "#142840",
  ouro: "#c89236",
  carvao: "#0e0e0e",
  papel: "#f3eee3",
} as const;

export const img = (f: string) =>
  staticFile(`producoes/start-maceio/imagens/${f}`);

/** Largura das imagens-base; as coordenadas das cenas usam essa grade (1125×2000). */
const BASE = 1125;
export const DESIGN = 1080 / BASE;

export const useFoto = () => {
  const { px } = useLayout();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { u: (v: number) => px(v * DESIGN), t: frame / fps };
};

/** Imagem posicionada na grade das fotos. */
export const Peca: React.FC<{
  readonly src: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly style?: React.CSSProperties;
}> = ({ src, x, y, w, h, style }) => {
  const { u } = useFoto();
  return (
    <Img
      src={img(src)}
      style={{
        position: "absolute",
        left: u(x),
        top: u(y),
        width: u(w),
        height: u(h),
        maxWidth: "none",
        ...style,
      }}
    />
  );
};

/** Letreiro gótico extraído das imagens da marca, tingido na cor pedida. */
export const Letreiro: React.FC<{
  readonly largura: number;
  readonly cor: string;
  readonly style?: React.CSSProperties;
}> = ({ largura, cor, style }) => {
  const { u } = useFoto();
  const id = `cor-${cor.replace("#", "")}`;
  return (
    <svg
      width={u(largura)}
      height={u(largura * (91 / 258))}
      viewBox="0 0 258 91"
      style={{ display: "block", ...style }}
    >
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feFlood floodColor={cor} />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
      </defs>
      <image
        href={img("logo.png")}
        width="258"
        height="91"
        filter={`url(#${id})`}
      />
    </svg>
  );
};

/** Emblema circular redesenhado a partir da imagem 4. */
export const Emblema: React.FC<{ readonly tamanho: number }> = ({
  tamanho,
}) => {
  const { u } = useFoto();
  return (
    <svg
      width={u(tamanho)}
      height={u(tamanho)}
      viewBox="14 28 500 500"
      style={{ display: "block", flexShrink: 0 }}
    >
      <circle cx="264" cy="278" r="250" fill={COR.ouro} />
      <g fill={COR.papel}>
        <circle cx="246" cy="162" r="39" />
        <circle cx="92" cy="282" r="36" />
        <circle cx="411" cy="274" r="36" />
        <path d="M158 216Q240 236 280 204Q308 178 308 104Q328 150 329 215Q312 310 216 426Q212 292 158 216Z" />
        <path d="M130 232Q150 306 74 338Q152 350 205 434Q208 306 130 232Z" />
        <path d="M340 262Q360 334 420 330Q458 324 493 293Q452 382 350 406Q268 420 219 458Q336 344 340 262Z" />
      </g>
    </svg>
  );
};

const Barras: React.FC<{
  readonly w: number;
  readonly h: number;
  readonly n?: number;
}> = ({ w, h, n = 34 }) => {
  const { u } = useFoto();
  return (
    <svg
      width={u(w)}
      height={u(h)}
      viewBox={`0 0 ${n * 4} 10`}
      preserveAspectRatio="none"
      style={{ display: "block" }}
    >
      {Array.from({ length: n }, (_, i) => (
        <rect
          key={i}
          x={i * 4}
          width={[1.2, 2.6, 1.8, 3.2, 1][(i * 7 + (i % 3)) % 5]}
          height="10"
          fill={COR.carvao}
        />
      ))}
    </svg>
  );
};

const Campo: React.FC<{
  readonly rotulo?: string;
  readonly valor: string;
  readonly tam: number;
}> = ({ rotulo, valor, tam }) => {
  const { u } = useFoto();
  return (
    <div
      style={{ lineHeight: 1.08, color: COR.carvao, whiteSpace: "pre-line" }}
    >
      {rotulo ? (
        <div style={{ fontSize: u(tam * 0.62), fontWeight: 500 }}>{rotulo}</div>
      ) : null}
      <div style={{ fontSize: u(tam), fontWeight: 700 }}>{valor}</div>
    </div>
  );
};

const Base: React.FC<{
  readonly w: number;
  readonly h: number;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({ w, h, children, style }) => {
  const { u } = useFoto();
  return (
    <div
      style={{
        position: "relative",
        width: u(w),
        height: u(h),
        borderRadius: u(20),
        overflow: "hidden",
        background: COR.papel,
        fontFamily: FONTE,
        ...style,
      }}
    >
      {children}
      <Img
        src={img("papel.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          mixBlendMode: "multiply",
        }}
      />
    </div>
  );
};

/** Cartão horizontal (600×300 na grade das fotos). */
export const Cartao: React.FC<{
  readonly cor?: string;
  readonly sombra?: boolean;
}> = ({ cor = COR.vinho, sombra = false }) => {
  const { u } = useFoto();
  const faixa: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    background: cor,
    color: COR.papel,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: `0 ${u(24)}px`,
    fontSize: u(25),
    fontWeight: 700,
  };
  return (
    <Base
      w={600}
      h={300}
      style={
        sombra
          ? { boxShadow: `0 ${u(5)}px ${u(14)}px rgba(20,10,5,0.5)` }
          : undefined
      }
    >
      <div style={{ ...faixa, top: 0, height: u(50) }}>
        <span>BOARDING PASS</span>
        <span>CARTÃO DE EMBARQUE</span>
      </div>
      <div style={{ ...faixa, bottom: 0, height: u(20) }} />
      <div
        style={{
          position: "absolute",
          left: u(28),
          top: u(62),
          display: "flex",
          gap: u(14),
          alignItems: "center",
        }}
      >
        <Letreiro largura={300} cor={COR.vinho} />
        <Emblema tamanho={66} />
      </div>
      <div
        style={{
          position: "absolute",
          left: u(28),
          top: u(184),
          display: "flex",
          gap: u(20),
        }}
      >
        <Campo rotulo="START" valor="UMADSAL EBJ" tam={25.5} />
        <Campo rotulo="DATA" valor="22 e 23 DE JANEIRO" tam={25.5} />
      </div>
      <div
        style={{
          position: "absolute",
          left: u(428),
          top: u(50),
          bottom: u(20),
          borderLeft: `${u(2)}px dashed #9a9183`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: u(448),
          top: u(68),
          display: "flex",
          flexDirection: "column",
          gap: u(22),
        }}
      >
        <Campo rotulo="START" valor="UMADSAL EBJ" tam={22.5} />
        <Barras w={126} h={92} />
      </div>
    </Base>
  );
};

/** Cartão principal, vertical (440×920 na grade das fotos), como na imagem 3. */
export const CartaoPrincipal: React.FC = () => {
  const { u } = useFoto();
  const lateral: React.CSSProperties = {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: u(50),
    background: COR.vinho,
    color: COR.papel,
    writingMode: "vertical-rl",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: `${u(40)}px 0`,
    fontSize: u(23),
    fontWeight: 700,
    letterSpacing: "0.04em",
  };
  return (
    <Base w={440} h={920}>
      <div style={{ ...lateral, left: 0, width: u(34), fontSize: u(17) }}>
        <span>BOARDING PASS</span>
        <span>BOARDING PASS</span>
      </div>
      <div style={{ ...lateral, right: 0 }}>
        <span>CARTÃO DE EMBARQUE</span>
        <span>BOARDING PASS</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: u(56),
          right: u(70),
          top: u(34),
          bottom: u(34),
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <Barras w={314} h={54} n={56} />
        <Letreiro largura={314} cor={COR.vinho} />
        <div style={{ height: u(3), background: COR.ouro }} />
        <Campo valor={"START\nUMADSAL\nEBJ"} tam={72} />
        <Campo rotulo="DATA" valor={"22 e 23\nDE JANEIRO"} tam={58} />
        <div style={{ borderTop: `${u(2)}px dashed #9a9183` }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Emblema tamanho={150} />
          <Barras w={140} h={150} n={24} />
        </div>
      </div>
    </Base>
  );
};
