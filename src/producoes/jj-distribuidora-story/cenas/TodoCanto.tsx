/** Cena 1 — o lugar-comum: garrafas idênticas, sem cor, andando no compasso. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Backdrop,
  ColorBloom,
  Layer,
  MotionProvider,
  TextReveal,
  easings,
  textPresets,
  useLayout,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { COR, temaJJ } from "../tema";
import { Em, Peca } from "./util";

/** Uma batida da trilha (150 BPM). */
const BATIDA = 60 / 150;
const PASSO = 250;

const Esteira: React.FC<{
  readonly slug: string;
  readonly y: number;
  readonly largura: number;
  readonly sentido: 1 | -1;
}> = ({ slug, y, largura, sentido }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const b = frame / fps / BATIDA;
  // anda um passo por batida e para: movimento de máquina
  const andado =
    Math.floor(b) + easings.enterStrong(Math.min(1, (b % 1) * 1.5));
  const passo = PASSO * (largura / 215);
  return (
    <AbsoluteFill
      style={{ translate: `${px(andado * passo * sentido)}px 0px` }}
    >
      {Array.from({ length: 22 }, (_, i) => (
        <Em key={i} x={(i - 10.5) * passo} y={y}>
          <Peca slug={slug} nome="comum.webp" largura={largura} />
        </Em>
      ))}
    </AbsoluteFill>
  );
};

export const TodoCanto: React.FC<CenaProps> = ({ slug }) => (
  <MotionProvider theme={temaJJ}>
    <AbsoluteFill>
      {/* começa no âmbar do cartão final: o loop do story emenda sem corte de cor */}
      <Backdrop color={COR.ambar} glows={[]} vignette={0} grain={0} />
      <ColorBloom
        steps={[{ color: COR.barro, at: 0 }]}
        origin={[0.5, 0.62]}
        duration="base"
      />
      <Layer depth={0.35} blur={12} opacity={0.55}>
        <Esteira slug={slug} y={330} largura={165} sentido={-1} />
      </Layer>
      <Layer depth={0}>
        <Esteira slug={slug} y={690} largura={290} sentido={1} />
      </Layer>
      <Layer depth={0}>
        <Em y={-690}>
          <TextReveal
            {...textPresets.chicote}
            font="body"
            text="Depósito tem"
            size={104}
            tracking="-0.03em"
            delay={0.15}
          />
        </Em>
        <Em y={-335}>
          <TextReveal
            {...textPresets.impacto}
            text={"em todo\ncanto."}
            size={330}
            lineHeight={0.8}
            delay={0.55}
            stagger={0.02}
          />
        </Em>
      </Layer>
      <Backdrop color="transparent" glows={[]} vignette={0.12} grain={0.1} />
    </AbsoluteFill>
  </MotionProvider>
);
