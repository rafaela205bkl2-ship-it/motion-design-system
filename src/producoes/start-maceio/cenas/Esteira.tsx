/** Cena 2 — a esteira avança e a mala vinho dá dois saltos; corte com ela no ar. */
import { Video } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { MotionProvider } from "../../../motion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { Peca, useFoto } from "../marca";

const TAMPO =
  "M0 850L60 858L98 875L108 893L92 920L62 945L47 975L50 1007L80 1037L122 1073L182 1108L270 1152L375 1197L515 1250L690 1308L905 1377L1130 1454V1084L1000 1056L800 1010L600 962L400 905L250 858L100 832L0 826Z";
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
        {/* esteira em movimento, feita com a textura e a luz da imagem 2 */}
        <Video
          src={staticFile("producoes/start-maceio/videos/esteira.webm")}
          muted
          style={{
            position: "absolute",
            left: 0,
            top: u(800),
            width: u(1125),
            height: u(680),
            maxWidth: "none",
          }}
        />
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
