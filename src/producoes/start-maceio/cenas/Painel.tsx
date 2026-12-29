/** Cena 1 — o painel split-flap trava em START UMADSAL EBJ / 22 e 23 DE JANEIRO. */
import { AbsoluteFill, interpolate } from "remotion";
import {
  MotionProvider,
  PerspectiveQuad,
  SplitFlap,
  useProgress,
  type Point,
} from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { DESIGN, FONTE, Peca, useFoto } from "../marca";

const canto = (x: number, y: number): Point => [x * DESIGN, y * DESIGN];

export const Painel = ({ cena, tema }: CenaProps) => {
  const { t } = useFoto();
  const camera = useProgress({ duration: cena.duracao, easing: "linear" });
  // tranco de câmera quando cada linha trava
  const tranco = [2.7, 3.4].reduce(
    (a, x) =>
      a + (t >= x ? Math.cos((t - x) * 70) * Math.exp(-(t - x) * 16) : 0),
    0,
  );
  return (
    <MotionProvider theme={tema}>
      <AbsoluteFill
        style={{
          scale: String(interpolate(camera, [0, 1], [1, 1.06])),
          translate: `0 ${tranco * 0.12}%`,
          transformOrigin: "53% 27%",
        }}
      >
        <Peca src="painel.jpg" x={0} y={0} w={1125} h={2000} />
        <PerspectiveQuad
          width={1663}
          height={130}
          corners={[
            canto(236, 455),
            canto(1001, 474),
            canto(992, 547),
            canto(224, 517),
          ]}
        >
          <SplitFlap
            text="START UMADSAL EBJ"
            duration={2.7}
            stagger={0.09}
            space={40}
            fontFamily={FONTE}
            seed="destino"
          />
        </PerspectiveQuad>
        <PerspectiveQuad
          width={1638}
          height={130}
          corners={[
            canto(203, 583),
            canto(977, 626),
            canto(969, 697),
            canto(190, 641),
          ]}
        >
          <SplitFlap
            text="22 e 23 DE JANEIRO"
            duration={3.4}
            stagger={0.07}
            space={40}
            fontFamily={FONTE}
            seed="data"
          />
        </PerspectiveQuad>
      </AbsoluteFill>
    </MotionProvider>
  );
};
