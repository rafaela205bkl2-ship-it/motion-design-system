/**
 * Thumb — recorte de uma imagem (foco + zoom) num quadro arredondado ou
 * circular. Base das capas em CardStack3D e dos rostos em AvatarGroup.
 */
import React from "react";
import { Img } from "remotion";

export type ThumbSource = {
  readonly src: string;
  /** Foco em fração da imagem. */
  readonly x?: number;
  readonly y?: number;
  /** Zoom sobre o enquadramento "cover". */
  readonly zoom?: number;
};

export const Thumb: React.FC<{
  readonly img: ThumbSource;
  readonly size: number;
  readonly radius: number | string;
  readonly border?: string;
}> = ({ img, size, radius, border }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: radius,
      overflow: "hidden",
      flexShrink: 0,
      border,
      position: "relative",
    }}
  >
    <Img
      src={img.src}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: `${(img.x ?? 0.5) * 100}% ${(img.y ?? 0.5) * 100}%`,
        transform: `scale(${img.zoom ?? 1})`,
        transformOrigin: `${(img.x ?? 0.5) * 100}% ${(img.y ?? 0.5) * 100}%`,
      }}
    />
  </div>
);
