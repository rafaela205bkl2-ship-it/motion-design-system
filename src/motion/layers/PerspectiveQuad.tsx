/**
 * Encaixa um conteúdo plano nos quatro cantos de uma superfície em perspectiva
 * (letreiro, tela, cartaz de uma foto). Usa homografia → matrix3d.
 */
import React from "react";
import { useMotion } from "../MotionProvider";

export type Point = readonly [number, number];

export type PerspectiveQuadProps = {
  readonly children: React.ReactNode;
  /** Tamanho do conteúdo plano, em px de design. */
  readonly width: number;
  readonly height: number;
  /** Cantos na tela, em px de design: sup. esq., sup. dir., inf. dir., inf. esq. */
  readonly corners: readonly [Point, Point, Point, Point];
  readonly style?: React.CSSProperties;
};

/** Homografia do retângulo w×h para o quadrilátero, no formato de matrix3d. */
const quadMatrix = (w: number, h: number, c: readonly Point[]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = c;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const k = (dx1 * sy - sx * dy1) / det;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + k * y3;
  return `matrix3d(${[
    a / w,
    d / w,
    0,
    g / w,
    b / h,
    e / h,
    0,
    k / h,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ].join(",")})`;
};

export const PerspectiveQuad: React.FC<PerspectiveQuadProps> = ({
  children,
  width,
  height,
  corners,
  style,
}) => {
  const { px } = useMotion();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: px(width),
        height: px(height),
        transformOrigin: "0 0",
        transform: quadMatrix(
          px(width),
          px(height),
          corners.map(([x, y]) => [px(x), px(y)] as const),
        ),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
