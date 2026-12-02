/**
 * FrameSequence — toca uma sequência de quadros numerados (ex.: render de Blender/CGI) em `public/`.
 *
 * Por quê: a produção do Vinho São Jorge renderiza o 3D fora do Remotion (Blender/Cycles) e monta
 * aqui. Quadro a quadro com <Img> é determinístico (cada quadro do vídeo = um arquivo) e sem perda
 * de compressão intermediária. Segura o primeiro/último quadro fora do intervalo (útil sob transições).
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { resolveEasing, type EasingInput } from "../easing";
import { useMotion } from "../MotionProvider";

export type FrameSequenceProps = {
  /** Pasta relativa a `public/` (sem barra inicial). */
  readonly dir: string;
  /** Número do primeiro quadro no disco. */
  readonly first?: number;
  /** Quantidade de quadros. */
  readonly count: number;
  /** Prefixo e extensão do arquivo: `${prefix}${0001}${ext}`. */
  readonly prefix?: string;
  readonly ext?: string;
  readonly digits?: number;
  /** Quadros por segundo do material (padrão: fps da composição). */
  readonly sourceFps?: number;
  /** Atraso, em segundos, antes do primeiro quadro (segura o primeiro). */
  readonly delay?: number;
  /** Velocidade de reprodução (0,5 = câmera lenta por repetição de quadros). */
  readonly speed?: number;
  /** Escala inicial e final (push-in sutil em placas estáticas), ao longo de `zoomDuration`. */
  readonly zoom?: [number, number];
  readonly zoomDuration?: number;
  readonly zoomEasing?: EasingInput;
  readonly fit?: "cover" | "contain";
  readonly style?: React.CSSProperties;
};

export const FrameSequence: React.FC<FrameSequenceProps> = ({
  dir,
  first = 1,
  count,
  prefix = "q_",
  ext = ".jpg",
  digits = 4,
  sourceFps,
  delay = 0,
  speed = 1,
  zoom,
  zoomDuration = 6,
  zoomEasing = "camera",
  fit = "cover",
  style,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  const t = frame / m.fps - delay;
  const i = Math.min(count - 1, Math.max(0, Math.floor(t * (sourceFps ?? m.fps) * speed + 1e-6)));
  const name = `${dir}/${prefix}${String(first + i).padStart(digits, "0")}${ext}`;
  const s = zoom
    ? interpolate(frame / m.fps, [0, zoomDuration], zoom, {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: resolveEasing(zoomEasing),
      })
    : 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <Img src={staticFile(name)} style={{ width: "100%", height: "100%", objectFit: fit, scale: String(s) }} />
    </AbsoluteFill>
  );
};
