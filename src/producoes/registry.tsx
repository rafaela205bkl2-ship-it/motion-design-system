/**
 * Registro das produções no Remotion Studio.
 * Este arquivo é ATUALIZADO AUTOMATICAMENTE por `npm run nova-producao`.
 * Edite à mão apenas se souber o que está fazendo (mantenha os marcadores).
 */
import React from "react";
import { Composition, Folder } from "remotion";
// <importacoes-producoes>
import { DURACAO as DVinhoSaoJorge, Producao as PVinhoSaoJorge } from "./vinho-sao-jorge/Producao";
// </importacoes-producoes>

export const Producoes: React.FC = () => {
  return (
    <Folder name="Producoes">
      {/* <composicoes-producoes> */}
      <Composition id="vinho-sao-jorge-9x16" component={PVinhoSaoJorge} durationInFrames={DVinhoSaoJorge} fps={24} width={1080} height={1920} />
      {/* </composicoes-producoes> */}
    </Folder>
  );
};
