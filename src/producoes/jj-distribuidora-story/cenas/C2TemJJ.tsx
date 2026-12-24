/** "E tem a JJ." — a cor explode, as fitas disparam e a tampinha assina o JJ. */
import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import {
  Backdrop,
  Bunting,
  Ribbons,
  ScriptType,
  useMotion,
} from "../../../motion";
import { COR, FESTA, FPS, local, MANUSCRITA } from "../marca";
import { arquivo, Em, Palco } from "./comum";

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const raios = m.px(2700);
  return (
    <>
      <Backdrop
        color="#C2310C"
        glows={[
          { x: 0.5, y: 0.52, size: 1700, color: "#F07A12", opacity: 0.95 },
        ]}
        vignette={0.2}
        grain={0.26}
      >
        <AbsoluteFill
          style={{ alignItems: "center", justifyContent: "center" }}
        >
          <Img
            src={arquivo("cordel/raios.svg")}
            style={{
              width: raios,
              height: raios,
              flexShrink: 0,
              translate: `0 ${m.px(50)}px`,
              rotate: `${frame * 0.35}deg`,
              scale: String(0.7 + 0.3 * (1 - Math.exp(-frame / 5))),
            }}
          />
        </AbsoluteFill>
      </Backdrop>
      <Ribbons
        at={0.02}
        origin={[0.5, 0.525]}
        colors={FESTA}
        text="ROLÊ BOM DA BAHIA"
        count={11}
        width={74}
        length={1900}
        speed={1500}
      />
      <Bunting
        colors={FESTA}
        at={local("c2", 58)}
        from={20}
        to={-30}
        sag={70}
      />
      <Em y={318}>
        <ScriptType
          text={"E  tem  a"}
          font={MANUSCRITA}
          size={300}
          color={COR.espuma}
          shadow={14}
          shadowColor={COR.sombra}
          rotate={-7}
          delay={local("c2", 60)}
          duration={11 / FPS}
        />
      </Em>
    </>
  );
};

export const C2TemJJ: React.FC = () => (
  <Palco fundo="#C2310C">
    <Conteudo />
  </Palco>
);
