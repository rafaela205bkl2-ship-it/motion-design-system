/** Cena 2 — a virada: o gelo derrete e a garrafa gelada assume o âmbar da marca. */
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Backdrop,
  Layer,
  MotionProvider,
  ObjectEnter,
  TextReveal,
  objectPresets,
  textPresets,
  useProgress,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { COR, temaJJ } from "../tema";
import { Em, Peca } from "./util";

export const SoAqui: React.FC<CenaProps> = ({ slug, cena }) => {
  const cam = useProgress({ duration: cena.duracao, easing: "linear" });
  return (
    <MotionProvider theme={temaJJ}>
      <AbsoluteFill style={{ scale: String(1 + 0.05 * cam) }}>
        <Backdrop
          color={COR.ambar}
          glows={[
            { x: 0.68, y: 0.5, size: 1700, color: "#FFD777", opacity: 0.95 },
            { x: 0.05, y: 1, size: 1200, color: "#D97A00", opacity: 0.7 },
          ]}
          vignette={0.12}
          grain={0.1}
        />
        <Layer depth={0.3} blur={14}>
          <Em x={400} y={-690}>
            <ObjectEnter
              {...objectPresets.flutuante}
              delay={0.55}
              rotateFrom={-40}
            >
              <Peca slug={slug} nome="gelo2.webp" largura={250} />
            </ObjectEnter>
          </Em>
        </Layer>
        <Layer depth={0}>
          <Em x={-225} y={-470}>
            <TextReveal
              {...textPresets.impacto}
              text="JJ,"
              size={560}
              lineHeight={0.8}
              delay={0.8}
              stagger={0.06}
            />
          </Em>
          <Em x={240} y={215}>
            <ObjectEnter
              motion="fall"
              from="top"
              distance={1500}
              delay={0.34}
              rotateFrom={22}
              rotate={8}
            >
              <Peca
                slug={slug}
                nome="garrafa.webp"
                largura={560}
                style={{
                  filter: "drop-shadow(-30px 40px 34px rgba(110,50,0,.45))",
                }}
              />
            </ObjectEnter>
          </Em>
          <Em x={-232} y={75}>
            <TextReveal
              {...textPresets.chicote}
              text={"só\naqui."}
              size={300}
              lineHeight={0.8}
              align="left"
              color={COR.espuma}
              delay={1.35}
              stagger={0.16}
            />
          </Em>
        </Layer>
        <Layer depth={0} style={{ zIndex: 101 }}>
          <Em x={-330} y={610}>
            <ObjectEnter
              {...objectPresets.flutuante}
              delay={0.62}
              rotateFrom={50}
            >
              <Peca slug={slug} nome="gelo1.webp" largura={330} />
            </ObjectEnter>
          </Em>
        </Layer>
        <Layer depth={0.25} blur={26} style={{ zIndex: 102 }}>
          <Em x={440} y={900}>
            <ObjectEnter
              motion="rise"
              from="bottom"
              distance={500}
              delay={0.5}
              float={18}
            >
              <Peca slug={slug} nome="gelo3.webp" largura={620} />
            </ObjectEnter>
          </Em>
        </Layer>
      </AbsoluteFill>
    </MotionProvider>
  );
};
