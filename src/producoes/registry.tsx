/**
 * Registro das produções no Remotion Studio.
 * Este arquivo é ATUALIZADO AUTOMATICAMENTE por `npm run nova-producao`.
 * Edite à mão apenas se souber o que está fazendo (mantenha os marcadores).
 */
import React from "react";
import { Composition, Folder } from "remotion";
// <importacoes-producoes>
import { DURACAO as DSantaCeiaCalice, Producao as PSantaCeiaCalice } from "./santa-ceia-calice/Producao";
// </importacoes-producoes>

export const Producoes: React.FC = () => {
  return (
    <Folder name="Producoes">
      {/* <composicoes-producoes> */}
      <Composition id="santa-ceia-calice-16x9" component={PSantaCeiaCalice} durationInFrames={DSantaCeiaCalice} fps={30} width={1920} height={1080} />
      {/* </composicoes-producoes> */}
    </Folder>
  );
};
