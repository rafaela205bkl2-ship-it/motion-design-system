/** Cena 4 — conversão: tampinha com o emblema, botão do WhatsApp e endereço. Final parado. */
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Backdrop,
  Bubbles,
  Layer,
  MotionProvider,
  ObjectEnter,
  PillReveal,
  TextReveal,
  textPresets,
  useLayout,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { COR, temaJJ } from "../tema";
import { Em, Peca } from "./util";

/** Glifo do WhatsApp (simple-icons, CC0). */
const WhatsApp: React.FC<{ readonly tamanho: number }> = ({ tamanho }) => (
  <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} fill={COR.verde}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

export const PedeNoZap: React.FC<CenaProps> = ({ slug, cena }) => {
  const { px } = useLayout();
  return (
    <MotionProvider theme={temaJJ}>
      <AbsoluteFill>
        <Backdrop
          color={COR.ambar}
          glows={[
            { x: 0.5, y: 0.3, size: 1500, color: "#FFD36B", opacity: 0.9 },
            { x: 0.5, y: 1.05, size: 1500, color: "#DB7F00", opacity: 0.75 },
          ]}
          vignette={0.08}
          grain={0.08}
        >
          <Bubbles color="#FFF1CF" opacity={0.5} count={54} />
        </Backdrop>
        <Layer depth={0}>
          <Em y={-430}>
            <ObjectEnter
              motion="fall"
              from="top"
              distance={1300}
              delay={0.7}
              rotateFrom={-120}
              rotate={-5}
              impact={0.06}
            >
              <Peca
                slug={slug}
                nome="tampa.webp"
                largura={660}
                style={{
                  filter: "drop-shadow(0px 34px 30px rgba(110,50,0,.45))",
                }}
              />
            </ObjectEnter>
          </Em>
          <Em y={92}>
            <TextReveal
              {...textPresets.impacto}
              text={"Pede no\nWhatsApp."}
              size={215}
              lineHeight={0.82}
              delay={1.4}
              stagger={0.018}
            />
          </Em>
          <Em y={400}>
            <PillReveal
              icon={<WhatsApp tamanho={px(104)} />}
              width={920}
              height={186}
              delay={1.95}
              pulses={[3.567, 4.367]}
              style={{
                boxShadow: `0 ${px(22)}px ${px(44)}px rgba(110,50,0,.4)`,
              }}
            >
              <div
                style={{
                  fontFamily: temaJJ.fonts.display,
                  fontWeight: 900,
                  fontSize: px(120),
                  lineHeight: 1,
                  color: COR.espuma,
                  whiteSpace: "nowrap",
                }}
              >
                {cena.apoio}
              </div>
            </PillReveal>
          </Em>
          <Em y={572}>
            <TextReveal
              {...textPresets.suave}
              font="body"
              weight={700}
              text={
                "Rua Papa João XXIII, 2633 – Tomba\nFeira de Santana – BA, 44090-652"
              }
              size={42}
              lineHeight={1.25}
              delay={2.5}
              stagger={0.03}
            />
          </Em>
          <Em y={664}>
            <TextReveal
              {...textPresets.suave}
              font="body"
              weight={500}
              text="Beba com moderação. Venda proibida para menores de 18 anos."
              size={28}
              delay={2.8}
              stagger={0.015}
            />
          </Em>
        </Layer>
      </AbsoluteFill>
    </MotionProvider>
  );
};
