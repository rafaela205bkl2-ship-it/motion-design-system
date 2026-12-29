/** Cena 2 — a esteira avança e a mala vinho dá dois saltos; corte com ela no ar. */
import { AbsoluteFill } from "remotion";
import { MotionProvider } from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { Peca, useFoto } from "../marca";

/** Emendas entre as lâminas, do fundo para a frente: [x1, y1, x2, y2] na grade das fotos. */
const LAMINAS = [
  [112, 884, 300, 880],
  [104, 906, 420, 900],
  [78, 930, 520, 926],
  [50, 955, 600, 940],
  [45, 980, 680, 958],
  [49, 1006, 745, 984],
  [79, 1036, 800, 1012],
  [121, 1073, 895, 1033],
  [181, 1107, 1000, 1058],
  [271, 1152, 1125, 1085],
  [375, 1198, 1235, 1113],
  [515, 1251, 1396, 1151],
  [690, 1310, 1550, 1189],
  [905, 1377, 1814, 1255],
  [1165, 1466, 2100, 1330],
];
const TAMPO =
  "M0 850L60 858L98 875L108 893L92 920L62 945L47 975L50 1007L80 1037L122 1073L182 1108L270 1152L375 1197L515 1250L690 1308L905 1377L1130 1454V1084L1000 1056L800 1010L600 962L400 905L250 858L100 832L0 826Z";
/** Lâminas por segundo. */
const VEL = 1.6;

/** Saltos em segundos da cena (a cena começa em 3,3 s do vídeo). */
const SALTOS = [
  { inicio: 1.3, voo: 0.3, altura: 52, giro: 5 },
  { inicio: 2.3, voo: 0.8, altura: 150, giro: 9 },
];

export const Esteira = ({ tema }: CenaProps) => {
  const { u, t } = useFoto();
  let alt = 0;
  let giro = 0;
  let amassa = 0;
  for (const s of SALTOS) {
    const p = (t - s.inicio) / s.voo;
    if (p > 0 && p < 1) {
      alt += s.altura * 4 * p * (1 - p);
      giro += s.giro * Math.sin(p * Math.PI);
    }
    const antes = (t - s.inicio + 0.12) / 0.12; // antecipação
    if (antes > 0 && antes < 1) amassa += 0.05 * Math.sin(antes * Math.PI);
    const depois = t - s.inicio - s.voo; // pouso
    if (depois >= 0)
      amassa += 0.07 * Math.exp(-depois * 14) * Math.cos(depois * 38);
  }
  const avanco = t * 22;
  const mx = 236 - 44 + avanco;
  const my = 732 + 50 + avanco * 0.36;
  const vibra = Math.sin(t * 47) * 0.7;

  return (
    <MotionProvider theme={tema}>
      <AbsoluteFill
        style={{ scale: String(1.02 + t * 0.012), transformOrigin: "45% 46%" }}
      >
        <Peca src="esteira.jpg" x={0} y={0} w={1125} h={2000} />
        <svg
          viewBox="0 0 1125 2000"
          style={{ position: "absolute", width: u(1125), height: u(2000) }}
        >
          <defs>
            <clipPath id="tampo">
              <path d={TAMPO} />
            </clipPath>
            <filter
              id="sombra-mala"
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation={9 + alt * 0.16} />
            </filter>
          </defs>
          <g clipPath="url(#tampo)">
            {LAMINAS.slice(0, -1).map((a, i) => {
              const f = (t * VEL) % 1;
              const b = LAMINAS[i + 1];
              const [x1, y1, x2, y2] = a.map((v, k) => v + (b[k] - v) * f);
              const g = 1.2 + ((i + f) / LAMINAS.length) * 4;
              return (
                <g key={i} opacity={i === 0 ? f : 1}>
                  <line
                    x1={x1}
                    y1={y1 + g * 0.9}
                    x2={x2}
                    y2={y2 + g * 0.9}
                    stroke="#a39890"
                    strokeWidth={g * 0.5}
                    opacity={0.32}
                  />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#120f10"
                    strokeWidth={g}
                    opacity={0.88}
                  />
                </g>
              );
            })}
            <ellipse
              cx={150 + avanco}
              cy={866}
              rx={260}
              ry={14}
              fill="#050506"
              opacity={0.55}
              filter="url(#sombra-mala)"
            />
            <polygon
              points="60,205 500,268 530,300 440,322 90,262"
              transform={`translate(${mx + alt * 0.1} ${my + alt * 0.35})`}
              fill="#050506"
              opacity={0.85 - Math.min(0.4, alt * 0.0035)}
              filter="url(#sombra-mala)"
            />
          </g>
        </svg>
        <Peca
          src="mala-preta.png"
          x={-122 + avanco * 0.75}
          y={716 + avanco * 0.1}
          w={248}
          h={122}
        />
        <Peca
          src="mala-azul.png"
          x={112 + avanco * 0.85}
          y={738 + avanco * 0.16}
          w={280}
          h={148}
        />
        <Peca
          src="mala-umadsal.png"
          x={mx}
          y={my - alt + vibra * (alt > 0 ? 0 : 1)}
          w={580}
          h={324}
          style={{
            rotate: `${-2.5 + giro}deg`,
            scale: `${1 + amassa * 0.5} ${1 - amassa}`,
            transformOrigin: "50% 92%",
          }}
        />
      </AbsoluteFill>
    </MotionProvider>
  );
};
