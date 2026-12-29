/** Cena 4 — a mão entra, escolhe o cartão em destaque e o tira de cena. */
import { AbsoluteFill } from "remotion";
import { MotionProvider, progressAt } from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { COR, Cartao, Peca, useFoto } from "../marca";

/** Cartões que completam a pilha onde a mão aparecia na foto: [x, y, giro, escala, cor]. */
const PILHA: [number, number, number, number, string][] = [
  [330, 850, -28, 1, COR.vinho],
  [650, 660, 6, 1, COR.azul],
  [1010, 60, 38, 1, COR.azul],
  [790, 40, -14, 1, COR.vinho],
  [1040, 330, -62, 1, COR.vinho],
  [700, 250, 24, 1, COR.azul],
  [960, 560, 12, 1, COR.ouro],
  [560, 470, -34, 1, COR.vinho],
  [840, 760, -26, 1, COR.azul],
  [300, 600, 16, 0.98, COR.azul],
  [640, 930, 9, 0.98, COR.vinho],
];

const SEGURA = 1.0;
const PUXA = 1.32;

export const Mao = ({ tema }: CenaProps) => {
  const { u, t } = useFoto();
  const entra = progressAt(t, 1, 0.28, 0.42, "enter");
  const desce = progressAt(t, 1, 0.82, 0.18, "camera");
  const puxa = progressAt(t, 1, PUXA, 0.5, (x) => x * x * (2.2 - 1.2 * x));
  // hesitação: a mão paira um instante antes de segurar
  const paira =
    Math.sin(Math.min(1, Math.max(0, (t - 0.6) / 0.35)) * Math.PI) * 14;
  const mx = (1 - entra) * 820 + (1 - desce) * 26 + puxa * 1150;
  const my = (1 - entra) * -900 + (1 - desce) * -34 - paira - puxa * 1250;
  const giro = (1 - entra) * 10 - puxa * 7;
  const aperta = progressAt(t, 1, SEGURA - 0.06, 0.12);
  const flexiona = Math.sin(Math.min(1, puxa * 2) * Math.PI) * 9;
  // vizinhos arrastados pelo cartão e assentando
  const arrasto = (i: number) => {
    const d = t - PUXA - 0.08 - i * 0.012;
    return d > 0
      ? (1 - Math.exp(-d * 9)) * (1 + 0.5 * Math.exp(-d * 7) * Math.cos(d * 22))
      : 0;
  };
  return (
    <MotionProvider theme={tema}>
      <AbsoluteFill
        style={{
          scale: String(1.05 - 0.03 * progressAt(t, 1, 0, 3, "enterSoft")),
          transformOrigin: "42% 42%",
        }}
      >
        <Peca src="pilha.jpg" x={0} y={0} w={1125} h={2000} />
        {PILHA.map(([x, y, r, s, c], i) => {
          const a = i > 6 ? arrasto(i) : 0;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: u(x + a * 12),
                top: u(y - a * 14),
                transform: `translate(-50%,-50%) rotate(${r + a * (i % 2 ? 2.4 : -1.8)}deg) scale(${s})`,
              }}
            >
              <Cartao cor={c} sombra />
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            left: u(455 + puxa * 1150),
            top: u(790 - puxa * 1250),
            transform: `translate(-50%,-50%) perspective(${u(1500)}px) rotate(${-17 - puxa * 7}deg) rotateX(${flexiona}deg) scale(${1.1 - aperta * 0.015 + puxa * 0.08})`,
            filter: `drop-shadow(0 ${u(6 + puxa * 30)}px ${u(9 + puxa * 26)}px rgba(15,8,4,0.5))`,
          }}
        >
          <Cartao cor={COR.vinho} />
        </div>
        <Peca
          src="mao.png"
          x={200 + mx}
          y={my}
          w={925}
          h={1060}
          style={{
            rotate: `${giro}deg`,
            transformOrigin: "20% 80%",
            filter: `drop-shadow(${u(-6 - (1 - desce) * 22)}px ${u(10 + (1 - desce) * 34)}px ${u(10 + (1 - desce) * 18)}px rgba(15,8,4,0.5))`,
          }}
        />
      </AbsoluteFill>
    </MotionProvider>
  );
};
