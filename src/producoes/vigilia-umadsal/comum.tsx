/**
 * Peças comuns às cenas da Vigília UMADSAL — só composição de recursos da
 * biblioteca (src/motion) com a identidade (cores, fontes, árvore, reticula).
 */
import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img } from "remotion";
import {
  Backdrop,
  CameraRig,
  Halftone,
  Layer,
  MotionProvider,
  ObjectEnter,
  TextReveal,
  useLayout,
  type CameraRigProps,
  type ObjectEnterProps,
} from "../../motion";
import { acentos, asset, COR, LETREIRO, tema, TEXTO } from "./identidade";

/** Posiciona o centro do filho em (x, y) da tela (0–1). */
export const Pos: React.FC<{
  readonly x?: number;
  readonly y?: number;
  readonly children: React.ReactNode;
  readonly z?: number;
  /** Âncora horizontal: centro (padrão), esquerda ou direita do filho em x. */
  readonly ancora?: "centro" | "esquerda" | "direita";
  readonly style?: React.CSSProperties;
}> = ({ x = 0.5, y = 0.5, children, z, ancora = "centro", style }) => (
  <div
    style={{
      position: "absolute",
      left: `${x * 100}%`,
      top: `${y * 100}%`,
      translate: ancora === "centro" ? "-50% -50%" : ancora === "esquerda" ? "0 -50%" : "-100% -50%",
      width: "max-content",
      zIndex: z,
      display: "flex",
      flexDirection: "column",
      alignItems: ancora === "centro" ? "center" : ancora === "esquerda" ? "flex-start" : "flex-end",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Fundo claro: "fundo base" oficial (brilho + árvore em meio-tom) com grão. */
export const FundoCreme: React.FC<{ readonly reticula?: boolean }> = ({
  reticula = true,
}) => (
  <Backdrop color={COR.creme} glows={[]} vignette={0.12} grain={0.1}>
    <Layer depth={0.3} drift={14}>
      <Img
        src={asset("imagens/fundo-base.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </Layer>
    {reticula ? (
      <Halftone color={COR.cobre} opacity={0.18} gradient="radial" spacing={24} drift={6} />
    ) : null}
  </Backdrop>
);

/** Fundo escuro: #271D1B com brilho cobre, árvore em meio-tom e reticula. */
export const FundoEscuro: React.FC<{
  readonly arvore?: number;
  readonly brilho?: string;
}> = ({ arvore = 0.55, brilho = COR.marrom }) => {
  const { px } = useLayout();
  return (
    <Backdrop
      color={COR.escuro}
      glows={[
        { x: 0.5, y: 0.42, size: 1500, color: brilho, opacity: 0.9 },
        { x: 0.2, y: 0.85, size: 900, color: COR.cobreEscuro, opacity: 0.35 },
      ]}
      vignette={0.35}
      grain={0.12}
    >
      {arvore > 0 ? (
        <Layer depth={0.5} drift={18}>
          <Img
            src={asset("imagens/arvore.png")}
            style={{
              position: "absolute",
              width: px(1500),
              left: "50%",
              bottom: px(-260),
              translate: "-50% 0",
              opacity: arvore,
            }}
          />
        </Layer>
      ) : null}
      <Halftone color={COR.cobre} opacity={0.14} gradient="radial" spacing={22} drift={5} />
    </Backdrop>
  );
};

/** Moldura de cena: tema da identidade + câmera. */
export const Cena: React.FC<{
  readonly fundo: React.ReactNode;
  readonly camera?: Omit<CameraRigProps, "children">;
  readonly children: React.ReactNode;
  /** Elementos acima da câmera (não sofrem zoom). */
  readonly hud?: React.ReactNode;
}> = ({ fundo, camera, children, hud }) => (
  <MotionProvider theme={tema}>
    <AbsoluteFill style={{ overflow: "hidden", background: COR.escuro }}>
      <CameraRig {...camera}>
        {/* isola o fundo: as Layers internas usam zIndex próprio */}
        <AbsoluteFill style={{ isolation: "isolate", zIndex: 0 }}>{fundo}</AbsoluteFill>
        <AbsoluteFill style={{ isolation: "isolate", zIndex: 1 }}>{children}</AbsoluteFill>
      </CameraRig>
      {hud}
    </AbsoluteFill>
  </MotionProvider>
);

/** Palavra que "bate" na tela: escala grande → 1 com desfoque (pop ≤ 6,5%). */
export const Bate: React.FC<
  Omit<ObjectEnterProps, "motion"> & { readonly de?: number }
> = ({ de = 2.4, duration = 0.32, overshoot = 0.065, blurFrom = 18, ...rest }) => (
  <ObjectEnter
    motion="pop"
    scaleFrom={de}
    duration={duration}
    overshoot={overshoot}
    blurFrom={blurFrom}
    {...rest}
  />
);

/** Texto no letreiro (Rennes), plano, com revelação por letra. */
export const Letreiro: React.FC<{
  readonly text: string;
  readonly size: number;
  readonly delay: number;
  readonly color?: string;
  readonly highlight?: string;
  readonly exitAt?: number;
  readonly by?: "char" | "word";
  readonly maxWidth?: number;
}> = ({ text, size, delay, color = COR.creme, highlight = COR.cobre, exitAt, by = "char", maxWidth = 960 }) => (
  <TextReveal
    text={text}
    by={by}
    delay={delay}
    size={size}
    font="display"
    weight={400}
    color={color}
    highlightColor={highlight}
    lineHeight={0.92}
    tracking="0.01em"
    stagger={by === "char" ? 0.022 : 0.06}
    duration={0.22}
    from={{ y: 60, blur: 16, scale: 1.25 }}
    exitAt={exitAt}
    exitBy="all"
    exitTo={{ blur: 18, scale: 0.9 }}
    maxWidth={maxWidth}
    accents={acentos(0.92)}
  />
);

/** Texto de apoio (Helvetica Neue → Inter), revelação por palavra. */
export const Apoio: React.FC<{
  readonly text: string;
  readonly size?: number;
  readonly delay: number;
  readonly color?: string;
  readonly highlight?: string;
  readonly weight?: number;
  readonly exitAt?: number;
  readonly uppercase?: boolean;
  readonly maxWidth?: number;
  readonly tracking?: string;
}> = ({ text, size = 58, delay, color = COR.creme, highlight = COR.cobre, weight = 900, exitAt, uppercase = false, maxWidth = 920, tracking = "-0.03em" }) => (
  <TextReveal
    text={text}
    by="word"
    delay={delay}
    size={size}
    font="body"
    weight={weight}
    color={color}
    highlightColor={highlight}
    lineHeight={1.02}
    tracking={tracking}
    stagger={0.05}
    duration={0.2}
    uppercase={uppercase}
    exitAt={exitAt}
    exitBy="all"
    maxWidth={maxWidth}
    style={{ fontFamily: TEXTO }}
  />
);

/** Etiqueta em caixa alta com fundo (rótulo de interface). */
export const Etiqueta: React.FC<{
  readonly children: React.ReactNode;
  readonly fundo?: string;
  readonly cor?: string;
  readonly size?: number;
  readonly rotate?: number;
}> = ({ children, fundo = COR.cobre, cor = COR.creme, size = 40, rotate = 0 }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        background: fundo,
        color: cor,
        fontFamily: TEXTO,
        fontWeight: 900,
        fontSize: px(size),
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        padding: `${px(size * 0.32)}px ${px(size * 0.6)}px`,
        borderRadius: px(size * 0.3),
        rotate: `${rotate}deg`,
        whiteSpace: "nowrap",
        boxShadow: `0 ${px(10)}px ${px(26)}px rgba(0,0,0,0.25)`,
      }}
    >
      {children}
    </div>
  );
};

/** Vídeo da galera num cartão (tom da identidade: sépia leve). */
export const CartaoVideo: React.FC<{
  readonly src: string;
  readonly w: number;
  readonly h: number;
  readonly trimBefore?: number;
  readonly borda?: string;
  readonly tom?: number;
  readonly raio?: number;
}> = ({ src, w, h, trimBefore = 0, borda = COR.creme, tom = 0.25, raio = 36 }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        width: px(w),
        height: px(h),
        borderRadius: px(raio),
        overflow: "hidden",
        border: `${px(10)}px solid ${borda}`,
        boxShadow: `0 ${px(30)}px ${px(70)}px rgba(0,0,0,0.45)`,
        background: COR.marrom,
        position: "relative",
      }}
    >
      <Video
        src={asset(src)}
        muted
        objectFit="cover"
        trimBefore={trimBefore}
        style={{
          width: "100%",
          height: "100%",
          filter: `sepia(${tom}) saturate(${1 - tom * 0.6}) contrast(1.05)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, transparent 55%, ${COR.escuro}AA 100%)`,
        }}
      />
    </div>
  );
};

export const FONTE_LETREIRO = LETREIRO;
