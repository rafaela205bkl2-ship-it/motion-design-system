/** Cenas com os vídeos da igreja: tela cheia (louvor, oração) e fotos em movimento. */
import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import {
  Backdrop,
  MotionProvider,
  ObjectEnter,
  TextSwap,
  Vine,
  objectPresets,
  textPresets,
  useLayout,
  useProgress,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { SOBRE_TERRA, temaAvante } from "../tema";
import { Titulo } from "./comum";

const arquivo = (slug: string, nome: string) =>
  staticFile(`producoes/${slug}/videos/${nome}.mp4`);

const Aproximar: React.FC<{
  readonly duracao: number;
  readonly children: React.ReactNode;
}> = ({ duracao, children }) => {
  const p = useProgress({ duration: duracao, easing: "wipeSmooth" });
  return (
    <AbsoluteFill style={{ scale: String(1 + 0.05 * p) }}>
      {children}
    </AbsoluteFill>
  );
};

/** Vídeo em tela cheia, com o texto na base para não cobrir rostos nem mãos. */
export const TelaCheia: React.FC<CenaProps> = ({ cena, slug }) => (
  <MotionProvider theme={temaAvante}>
    <AbsoluteFill style={{ background: temaAvante.palette.background }}>
      <Aproximar duracao={cena.duracao}>
        <Video
          src={staticFile(`producoes/${slug}/${cena.video}`)}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </Aproximar>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to top, rgba(18,36,25,0.88) 10%, rgba(18,36,25,0) 52%)",
        }}
      />
      <Titulo
        cena={cena}
        posicao="base"
        cor={SOBRE_TERRA.texto}
        destaque={SOBRE_TERRA.destaque}
      />
    </AbsoluteFill>
  </MotionProvider>
);

type Foto = {
  video: string;
  /** Entrada, em segundos. */
  em: number;
  /** Centro, em px de design a partir do centro da tela. */
  x: number;
  y: number;
  largura: number;
  altura: number;
  giro: number;
};

const Fotos: React.FC<{ readonly slug: string; readonly fotos: Foto[] }> = ({
  slug,
  fotos,
}) => {
  const { px } = useLayout();
  const { fps } = useVideoConfig();
  return (
    <>
      {fotos.map((f) => (
        <AbsoluteFill
          key={f.video}
          style={{
            justifyContent: "center",
            alignItems: "center",
            translate: `${px(f.x)}px ${px(f.y)}px`,
          }}
        >
          <Sequence from={Math.round(f.em * fps)} layout="none" name={f.video}>
            <ObjectEnter
              {...objectPresets.subida}
              rotate={f.giro}
              rotateFrom={f.giro * 2.5}
            >
              <div
                style={{
                  padding: px(16),
                  background: "#FFFFFF",
                  borderRadius: px(26),
                  boxShadow: `0 ${px(26)}px ${px(60)}px rgba(32,57,43,0.24)`,
                }}
              >
                <Video
                  src={arquivo(slug, f.video)}
                  muted
                  objectFit="cover"
                  style={{
                    display: "block",
                    width: px(f.largura),
                    height: px(f.altura),
                    borderRadius: px(14),
                    overflow: "hidden",
                  }}
                />
              </div>
            </ObjectEnter>
          </Sequence>
        </AbsoluteFill>
      ))}
    </>
  );
};

const Papel: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => {
  const { px } = useLayout();
  return (
    <MotionProvider theme={temaAvante}>
      <AbsoluteFill>
        <Backdrop
          glows={[
            { x: 0.5, y: 0.6, size: 1500, color: "#DDE9BF", opacity: 0.8 },
          ]}
          vignette={0.05}
          grain={0.08}
        />
        <Vine
          length={1180}
          width={420}
          leaves={11}
          rotate={-7}
          duration={2.8}
          style={{ right: px(-130), bottom: px(-60) }}
        />
        <Vine
          length={1000}
          width={380}
          leaves={9}
          rotate={9}
          flip
          delay={0.3}
          duration={2.8}
          style={{ left: px(-150), bottom: px(-80) }}
        />
        {children}
      </AbsoluteFill>
    </MotionProvider>
  );
};

const RETRATO = { largura: 800, altura: 870 };
const FAIXA = { largura: 850, altura: 527 };

export const Juntos: React.FC<CenaProps> = ({ cena, slug }) => (
  <Papel>
    <Fotos
      slug={slug}
      fotos={[
        {
          video: "abraco-porta",
          em: 0.15,
          x: -20,
          y: 150,
          giro: -3,
          ...RETRATO,
        },
        {
          video: "abraco-salao",
          em: 1.95,
          x: 20,
          y: 190,
          giro: 2.5,
          ...RETRATO,
        },
      ]}
    />
    <Titulo cena={cena} />
  </Papel>
);

export const Bencaos: React.FC<CenaProps> = ({ cena, slug }) => (
  <Papel>
    <Fotos
      slug={slug}
      fotos={[
        {
          video: "maos-erguidas",
          em: 0.15,
          x: -16,
          y: -100,
          giro: -1.8,
          ...FAIXA,
        },
        { video: "bencao", em: 0.75, x: 16, y: 470, giro: 1.6, ...FAIXA },
      ]}
    />
    <Titulo cena={cena} />
  </Papel>
);

export const Montagem: React.FC<CenaProps> = ({ cena, slug }) => {
  const { pick, safe } = useLayout();
  const frases = (cena.texto ?? "").split("|").map((t) => t.trim());
  const inicio = [0.3, 2.7, 5.4];
  return (
    <Papel>
      <Fotos
        slug={slug}
        fotos={[
          { video: "livreto", em: 0.1, x: 0, y: 170, giro: -2, ...RETRATO },
          { video: "beijo", em: 1.6, x: -22, y: 190, giro: 2.5, ...RETRATO },
          {
            video: "tchau-irmas",
            em: 2.9,
            x: 24,
            y: 165,
            giro: -3,
            ...RETRATO,
          },
          {
            video: "beijo-casal",
            em: 4.2,
            x: -18,
            y: 200,
            giro: 2,
            ...RETRATO,
          },
          { video: "joia", em: 5.2, x: 20, y: 172, giro: -2.2, ...RETRATO },
          {
            video: "tchau-casal",
            em: 6.2,
            x: 0,
            y: 190,
            giro: 1.2,
            ...RETRATO,
          },
        ]}
      />
      <AbsoluteFill
        style={{ zIndex: 200, alignItems: "center", paddingTop: safe.top }}
      >
        <TextSwap
          {...textPresets.titulo}
          items={frases.map((text, i) => ({ text, at: inicio[i] }))}
          size={pick({ vertical: 122, horizontal: 110, square: 100 })}
          lineHeight={1.08}
        />
      </AbsoluteFill>
    </Papel>
  );
};
