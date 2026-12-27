/**
 * Registro das produções no Remotion Studio.
 * Este arquivo é ATUALIZADO AUTOMATICAMENTE por `npm run nova-producao`.
 * Edite à mão apenas se souber o que está fazendo (mantenha os marcadores).
 */
import React from "react";
import { Composition, Folder } from "remotion";
// <importacoes-producoes>
import { DURACAO as DLutoPrGenivalBento, Producao as PLutoPrGenivalBento } from "./luto-pr-genival-bento/Producao";
// </importacoes-producoes>

export const Producoes: React.FC = () => {
  return (
    <Folder name="Producoes">
      {/* <composicoes-producoes> */}
      <Composition id="luto-pr-genival-bento-9x16" component={PLutoPrGenivalBento} durationInFrames={DLutoPrGenivalBento} fps={30} width={1080} height={1920} />
      {/* </composicoes-producoes> */}
    </Folder>
  );
};
