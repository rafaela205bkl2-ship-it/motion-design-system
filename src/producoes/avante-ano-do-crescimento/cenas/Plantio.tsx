/**
 * Cenas da mão e da planta. Cada uma continua de onde a anterior parou:
 * `growth` e `view` do fim de uma são os do começo da próxima.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Backdrop,
  MotionProvider,
  PlantingScene,
  TextReveal,
  textPresets,
  useLayout,
  type PlantingSceneProps,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { SOBRE_TERRA, temaAvante } from "../tema";
import { Titulo } from "./comum";

const Ceu: React.FC = () => (
  <Backdrop
    color="#EEF1DF"
    glows={[
      { x: 0.12, y: 0.05, size: 1500, color: "#FFF0BF", opacity: 0.95 },
      { x: 0.85, y: 0.42, size: 1100, color: "#CFE0A6", opacity: 0.75 },
      { x: 0.25, y: 0.5, size: 1000, color: "#D9E7B8", opacity: 0.8 },
    ]}
    vignette={0}
    grain={0.08}
  />
);

const criar = (
  plantio: PlantingSceneProps,
  posicao: "alto" | "base",
): React.FC<CenaProps> => {
  const Cena: React.FC<CenaProps> = ({ cena }) => (
    <MotionProvider theme={temaAvante}>
      <AbsoluteFill>
        <Ceu />
        <PlantingScene {...plantio} />
        {posicao === "base" ? (
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(to top, rgba(28,17,10,0.72) 8%, rgba(28,17,10,0) 42%)",
            }}
          />
        ) : null}
        <Titulo
          cena={cena}
          posicao={posicao}
          cor={posicao === "base" ? SOBRE_TERRA.texto : undefined}
          destaque={posicao === "base" ? SOBRE_TERRA.destaque : undefined}
        />
      </AbsoluteFill>
    </MotionProvider>
  );
  return Cena;
};

export const Semear = criar(
  {
    action: "semear",
    delay: -0.8,
    speed: 0.88,
    view: [4.7, 4.2],
    growthDuration: 4,
    groundAt: 0.6,
  },
  "base",
);
export const Cobrir = criar(
  { action: "cobrir", view: [4.2, 4.5], growthDuration: 3.6, groundAt: 0.6 },
  "base",
);
export const Broto = criar(
  {
    action: "regar",
    growth: [0.03, 0.22],
    growthDelay: 1.3,
    growthDuration: 2.8,
    view: [4.5, 4.5],
  },
  "alto",
);
export const Cuidado = criar(
  {
    action: "cuidar",
    growth: [0.22, 0.45],
    growthDelay: 0.5,
    growthDuration: 3.2,
    view: [4.5, 7],
  },
  "alto",
);
export const Arbusto = criar(
  {
    action: "regar",
    growth: [0.45, 0.64],
    growthDelay: 0.6,
    growthDuration: 3.3,
    view: [7, 11],
  },
  "alto",
);

/** Encerramento: a árvore se forma, depois a assinatura fica parada. */
export const Arvore: React.FC<CenaProps> = ({ cena }) => {
  const { px, safe } = useLayout();
  return (
    <MotionProvider theme={temaAvante}>
      <AbsoluteFill>
        <Ceu />
        <PlantingScene
          growth={[0.64, 1]}
          growthDelay={0.2}
          growthDuration={4.2}
          view={[11, 22]}
          groundAt={[0.76, 0.86]}
        />
        <AbsoluteFill
          style={{ alignItems: "center", paddingTop: safe.top, gap: px(10) }}
        >
          <TextReveal
            {...textPresets.rotulo}
            text={cena.rotulo ?? ""}
            color={temaAvante.palette.muted}
            delay={2.6}
          />
          <TextReveal
            {...textPresets.impacto}
            text={cena.texto ?? ""}
            size={224}
            lineHeight={1.1}
            delay={2.9}
          />
          <TextReveal
            {...textPresets.suave}
            text={cena.apoio ?? ""}
            size={70}
            color={temaAvante.palette.accent}
            delay={3.6}
          />
          <TextReveal
            {...textPresets.rotulo}
            text="Ano do Crescimento"
            size={36}
            delay={4}
            style={{ marginTop: px(18) }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    </MotionProvider>
  );
};
