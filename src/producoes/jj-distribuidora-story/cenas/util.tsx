import React from "react";
import { Img, staticFile } from "remotion";
import { useLayout } from "../../../motion";

/** Imagem da produção posicionada pelo centro, em px de design a partir do centro da tela. */
export const Peca: React.FC<{
  readonly slug: string;
  readonly nome: string;
  readonly largura: number;
  readonly style?: React.CSSProperties;
}> = ({ slug, nome, largura, style }) => {
  const { px } = useLayout();
  return (
    <Img
      src={staticFile(`producoes/${slug}/imagens/${nome}`)}
      style={{ width: px(largura), display: "block", ...style }}
    />
  );
};

/** Ancora o centro do conteúdo num ponto (px de design, a partir do centro da tela). */
export const Em: React.FC<{
  readonly x?: number;
  readonly y?: number;
  readonly children: React.ReactNode;
}> = ({ x = 0, y = 0, children }) => {
  const { width, height, px } = useLayout();
  return (
    <div
      style={{
        position: "absolute",
        left: width / 2 + px(x),
        top: height / 2 + px(y),
        width: "max-content",
        translate: "-50% -50%",
      }}
    >
      {children}
    </div>
  );
};
