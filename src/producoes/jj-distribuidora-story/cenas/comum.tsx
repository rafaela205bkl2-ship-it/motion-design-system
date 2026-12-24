import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { MotionProvider, useMotion } from "../../../motion";
import { temaJJ } from "../marca";

export const arquivo = (f: string) =>
  staticFile(`producoes/jj-distribuidora-story/${f}`);

export const Palco: React.FC<{
  readonly fundo?: string;
  readonly children: React.ReactNode;
}> = ({ fundo, children }) => (
  <MotionProvider theme={temaJJ}>
    <AbsoluteFill style={{ background: fundo, overflow: "hidden" }}>
      {children}
    </AbsoluteFill>
  </MotionProvider>
);

/** Bloco centralizado na horizontal, com topo em px de design. */
export const Em: React.FC<{
  readonly y: number;
  readonly x?: number;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({ y, x, children, style }) => {
  const m = useMotion();
  return (
    <div
      style={{
        position: "absolute",
        top: m.px(y),
        left: x === undefined ? 0 : m.px(x),
        width: x === undefined ? "100%" : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
