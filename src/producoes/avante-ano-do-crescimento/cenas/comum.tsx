import React from "react";
import { AbsoluteFill } from "remotion";
import { TextReveal, textPresets, useLayout, useMotion } from "../../../motion";
import type { CenaRoteiro } from "../../_runtime/types";

/** Título e apoio da cena, no alto ou na base da área segura. */
export const Titulo: React.FC<{
  readonly cena: Pick<CenaRoteiro, "rotulo" | "texto" | "apoio">;
  readonly posicao?: "alto" | "base";
  readonly cor?: string;
  readonly destaque?: string;
  readonly delay?: number;
}> = ({ cena, posicao = "alto", cor, destaque, delay = 0.25 }) => {
  const { px, safe, pick } = useLayout();
  const m = useMotion();
  return (
    <AbsoluteFill
      style={{
        zIndex: 200,
        padding: `${safe.top}px ${safe.x}px ${safe.bottom}px`,
        alignItems: "center",
        justifyContent: posicao === "alto" ? "flex-start" : "flex-end",
        gap: px(22),
      }}
    >
      {cena.rotulo ? (
        <TextReveal
          {...textPresets.rotulo}
          text={cena.rotulo}
          color={cor ?? m.palette.muted}
          delay={delay}
        />
      ) : null}
      {cena.texto ? (
        <TextReveal
          {...textPresets.titulo}
          text={cena.texto}
          color={cor}
          highlightColor={destaque}
          delay={delay + 0.1}
          size={pick({ vertical: 122, horizontal: 110, square: 100 })}
          lineHeight={1.08}
        />
      ) : null}
      {cena.apoio ? (
        <TextReveal
          {...textPresets.frase}
          text={cena.apoio}
          color={cor ?? m.palette.muted}
          delay={delay + 0.9}
          size={54}
        />
      ) : null}
    </AbsoluteFill>
  );
};
