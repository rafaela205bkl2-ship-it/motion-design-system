/**
 * Registro das produções no Remotion Studio.
 * Este arquivo é ATUALIZADO AUTOMATICAMENTE por `npm run nova-producao`.
 * Edite à mão apenas se souber o que está fazendo (mantenha os marcadores).
 */
import React from "react";
import { Composition, Folder } from "remotion";
// <importacoes-producoes>
import { DURACAO as DAndradeImportsFimDeAno, Producao as PAndradeImportsFimDeAno } from "./andrade-imports-fim-de-ano/Producao";
// </importacoes-producoes>

export const Producoes: React.FC = () => {
  return (
    <Folder name="Producoes">
      {/* <composicoes-producoes> */}
      <Composition id="andrade-imports-fim-de-ano-9x16" component={PAndradeImportsFimDeAno} durationInFrames={DAndradeImportsFimDeAno} fps={30} width={1080} height={1920} />
      {/* </composicoes-producoes> */}
    </Folder>
  );
};
