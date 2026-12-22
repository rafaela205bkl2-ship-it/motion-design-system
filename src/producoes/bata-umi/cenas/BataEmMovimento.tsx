/**
 * Cena única: o render 3D da bata em tela cheia (feito em producoes/bata-umi/3d).
 * Substitui o animatic, que desfocaria o vídeo como fundo.
 */
import { Video } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";

export const BataEmMovimento: React.FC<CenaProps> = ({ cena, slug }) => (
  <AbsoluteFill>
    <Video
      src={staticFile(`producoes/${slug}/${cena.video}`)}
      muted
      objectFit="cover"
      style={{ width: "100%", height: "100%" }}
    />
  </AbsoluteFill>
);
