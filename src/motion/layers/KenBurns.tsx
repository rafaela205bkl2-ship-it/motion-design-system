/**
 * KenBurns — zoom e pan lentos sobre uma imagem parada (pintura, foto).
 *
 * O quê: posiciona a imagem para que o ponto de foco (fração da imagem) fique
 * no centro do quadro, cobrindo a tela, e interpola foco e zoom de `from` para
 * `to` ao longo da duração. Por quê: em formatos verticais, pinturas
 * horizontais precisam de "câmera" para serem lidas; o pan guia o olhar até o
 * detalhe que ilustra a fala. Criado para a produção ceia-do-senhor-reels.
 */
import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import type { EasingInput } from "../easing";
import { progressAt, useMotion } from "../MotionProvider";

export type KenBurnsFrame = {
  /** Ponto de foco, em fração da imagem (0–1). */
  readonly x: number;
  readonly y: number;
  /** Zoom sobre o mínimo que cobre o quadro (1 = cobre exatamente). */
  readonly zoom: number;
};

export type KenBurnsProps = {
  readonly src: string;
  /** Tamanho natural da imagem, em px. */
  readonly width: number;
  readonly height: number;
  readonly from: KenBurnsFrame;
  readonly to?: KenBurnsFrame;
  /** Duração do movimento, em segundos (normalmente a duração do plano). */
  readonly duration: number;
  readonly delay?: number;
  readonly easing?: EasingInput;
  /**
   * Proporção (largura/altura) do contêiner. Padrão: a do vídeo. Informe ao
   * usar a imagem dentro de um card, para o enquadramento valer no card.
   */
  readonly aspect?: number;
  readonly style?: React.CSSProperties;
};

export const KenBurns: React.FC<KenBurnsProps> = ({
  src,
  width: iw,
  height: ih,
  from,
  to = from,
  duration,
  delay = 0,
  easing = "camera",
  aspect,
  style,
}) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const m = useMotion();
  const p = progressAt(frame, m.fps, delay, duration, easing);
  const lerp = (a: number, b: number) => a + (b - a) * p;
  // unidades: largura do contêiner = 1, altura = 1 / A
  const A = aspect ?? W / H;
  const cover = Math.max(1 / iw, 1 / A / ih);
  const s = cover * lerp(from.zoom, to.zoom);
  const dw = iw * s;
  const dh = ih * s * A; // em fração da altura do contêiner
  // foco no centro, sem deixar bordas aparecerem
  const fx = lerp(from.x, to.x) * dw;
  const fy = lerp(from.y, to.y) * dh;
  const left = Math.min(0, Math.max(1 - dw, 0.5 - fx));
  const top = Math.min(0, Math.max(1 - dh, 0.5 - fy));
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <Img
        src={src}
        style={{
          position: "absolute",
          left: `${left * 100}%`,
          top: `${top * 100}%`,
          width: `${dw * 100}%`,
          height: `${dh * 100}%`,
          maxWidth: "none",
        }}
      />
    </AbsoluteFill>
  );
};
