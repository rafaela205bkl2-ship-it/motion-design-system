/**
 * Homenagem: a arte original em camadas. Céu e retrato se movem desde o início;
 * as palavras surgem a partir de 2 s. Posições medidas na arte (1125 × 2000).
 */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  LivingSky,
  Mist,
  MotionProvider,
  ObjectEnter,
  Sway,
  WipeReveal,
  useLayout,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";

const LARGURA_ARTE = 1125;
/** Início das palavras, em segundos. */
const PALAVRAS = 2;

/** Posição e largura de cada recorte na arte original. */
const LETRAS = [
  { arquivo: "letra-l", x: 205, largura: 140 },
  { arquivo: "letra-u", x: 378, largura: 158 },
  { arquivo: "letra-t", x: 570, largura: 156 },
  { arquivo: "letra-o", x: 755, largura: 162 },
];

export const Homenagem: React.FC<CenaProps> = ({ slug, tema }) => {
  const { px } = useLayout();
  const a = (v: number) => px((v * 1080) / LARGURA_ARTE);
  const src = (f: string) => staticFile(`producoes/${slug}/imagens/${f}`);
  const em = (x: number, y: number, largura: number): React.CSSProperties => ({
    position: "absolute",
    left: a(x),
    top: a(y),
    width: a(largura),
  });
  const recorte = (arquivo: string) => (
    <Img
      src={src(`${arquivo}.png`)}
      style={{ width: "100%", display: "block" }}
    />
  );
  const sombra = `drop-shadow(0 ${px(4)}px ${px(14)}px rgba(0,0,0,0.55))`;

  return (
    <MotionProvider theme={tema}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <LivingSky src={src("fundo.jpg")} origin={[0.5, 0]} />
        <Sway
          angle={1.5}
          shift={9}
          period={5}
          pivot="50% 96%"
          style={em(150, 280, 830)}
        >
          {recorte("pessoa")}
        </Sway>
        <Mist
          y={0.605}
          spread={0.07}
          color={[0.3, 0.3, 0.3]}
          opacity={0.55}
          drift={34}
        />

        <AbsoluteFill style={{ filter: sombra }}>
          {LETRAS.map((l, i) => (
            <div key={l.arquivo} style={em(l.x, 1270, l.largura)}>
              <ObjectEnter
                motion="rise"
                from="bottom"
                distance={46}
                blurFrom={16}
                duration={0.9}
                delay={PALAVRAS + i * 0.16}
              >
                {recorte(l.arquivo)}
              </ObjectEnter>
            </div>
          ))}
        </AbsoluteFill>
        <AbsoluteFill style={{ filter: sombra }}>
          <WipeReveal
            delay={PALAVRAS + 0.9}
            duration={0.4}
            style={em(90, 1485, 110)}
          >
            {recorte("pr")}
          </WipeReveal>
          <WipeReveal
            delay={PALAVRAS + 1.2}
            duration={1.4}
            style={em(180, 1485, 850)}
          >
            {recorte("nome")}
          </WipeReveal>
        </AbsoluteFill>
        {[
          { arquivo: "nascimento", x: 335, y: 1675, largura: 195, em: 2.7 },
          { arquivo: "falecimento", x: 605, y: 1675, largura: 190, em: 3 },
          { arquivo: "logotipo", x: 410, y: 1835, largura: 305, em: 3.5 },
        ].map((e) => (
          <div key={e.arquivo} style={em(e.x, e.y, e.largura)}>
            <ObjectEnter
              motion="rise"
              from="bottom"
              distance={18}
              blurFrom={8}
              duration={0.8}
              delay={PALAVRAS + e.em}
            >
              {recorte(e.arquivo)}
            </ObjectEnter>
          </div>
        ))}
      </AbsoluteFill>
    </MotionProvider>
  );
};
