/** Cena 3 — macro: câmera desce pela condensação até o preto do rótulo, onde o texto mora. */
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Backdrop,
  Layer,
  MotionProvider,
  TextReveal,
  textPresets,
  useLayout,
  useProgress,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { COR, temaJJ } from "../tema";
import { Em, Peca } from "./util";

export const Gelada: React.FC<CenaProps> = ({ slug, cena }) => {
  const { px } = useLayout();
  const desce = useProgress({ duration: 1.3, easing: "enterStrong" });
  const deriva = useProgress({ duration: cena.duracao, easing: "linear" });
  return (
    <MotionProvider theme={temaJJ}>
      <AbsoluteFill>
        <Backdrop
          color={COR.ambar}
          glows={[
            { x: 0.5, y: 0.2, size: 1500, color: "#FFD777", opacity: 0.8 },
          ]}
          vignette={0}
          grain={0}
        />
        <AbsoluteFill
          style={{
            translate: `0px ${px(-430 - 230 * desce - 40 * deriva)}px`,
            scale: String(1.16 - 0.1 * desce + 0.04 * deriva),
          }}
        >
          <Em>
            <Peca slug={slug} nome="macro.webp" largura={1420} />
          </Em>
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, transparent 53%, ${COR.preto} 66%)`,
          }}
        />
        <Layer depth={0}>
          <Em y={290}>
            <TextReveal
              {...textPresets.chicote}
              text="Gelada"
              size={400}
              lineHeight={0.8}
              color={COR.espuma}
              delay={0.55}
            />
          </Em>
          <Em y={515}>
            <TextReveal
              {...textPresets.frase}
              text="é o mínimo."
              size={124}
              tracking="-0.03em"
              color={COR.ambar}
              delay={0.95}
            />
          </Em>
        </Layer>
      </AbsoluteFill>
    </MotionProvider>
  );
};
