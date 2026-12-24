/** "E tem a JJ." — dentro da cerveja, com o JJ no letreiro da própria marca. */
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  overshootProgress,
  PosterType,
  SparklingLiquid,
  useMotion,
} from "../../../motion";
import { COR, FPS, local } from "../marca";
import { GlifoJJ } from "../Logo";
import { Em, Palco } from "./comum";

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const bate = (q: number) =>
    overshootProgress({
      frame: Math.max(0, frame - q),
      fps: FPS,
      durationInFrames: 9,
      amount: 0.065,
    });
  const camera = interpolate(frame, [0, 59], [1, 1.07]);
  return (
    <>
      <SparklingLiquid
        level={interpolate(frame, [0, 22], [0.7, 0.885], {
          extrapolateRight: "clamp",
          easing: (t) => 1 - (1 - t) ** 3,
        })}
        foam={0.075}
        bubbles={1}
        turbulence={interpolate(frame, [0, 26], [1, 0.35], {
          extrapolateRight: "clamp",
        })}
        speed={1.5}
        timeOffset={3}
      />
      <div style={{ position: "absolute", inset: 0, scale: String(camera) }}>
        <Em y={520}>
          <PosterType
            enter="mask"
            delay={local("c2", 55)}
            duration={0.34}
            color={COR.espuma}
            extrude={13}
            extrudeColor="#6E2703"
            lines={[{ text: "E TEM A", size: 288 }]}
          />
        </Em>
        <Em y={840}>
          <div
            style={{
              filter: `drop-shadow(0 ${m.px(26)}px ${m.px(30)}px rgba(90,30,0,.45))`,
            }}
          >
            <GlifoJJ
              largura={840}
              extrusao={16}
              sombra="#6E2703"
              p={[bate(15), bate(18)]}
            />
          </div>
        </Em>
      </div>
    </>
  );
};

export const C2TemJJ: React.FC = () => (
  <Palco fundo={COR.creme}>
    <Conteudo />
  </Palco>
);
