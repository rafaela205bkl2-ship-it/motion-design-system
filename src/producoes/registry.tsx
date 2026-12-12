/**
 * Registro das produções no Remotion Studio.
 * Este arquivo é ATUALIZADO AUTOMATICAMENTE por `npm run nova-producao`.
 * Edite à mão apenas se souber o que está fazendo (mantenha os marcadores).
 */
import React from "react";
import { Composition, Folder } from "remotion";
// <importacoes-producoes>
import { DURACAO as DSantaCeiaCalice, Producao as PSantaCeiaCalice } from "./santa-ceia-calice/Producao";
import { DURACAO as DCeiaDoSenhorReels, Producao as PCeiaDoSenhorReels } from "./ceia-do-senhor-reels/Producao";
import { DURACAO as DCeiaDoSenhorMotion, Producao as PCeiaDoSenhorMotion } from "./ceia-do-senhor-motion/Producao";
// </importacoes-producoes>

export const Producoes: React.FC = () => {
  return (
    <Folder name="Producoes">
      {/* <composicoes-producoes> */}
      <Composition id="santa-ceia-calice-16x9" component={PSantaCeiaCalice} durationInFrames={DSantaCeiaCalice} fps={30} width={1920} height={1080} />
      <Composition id="ceia-do-senhor-reels-9x16" component={PCeiaDoSenhorReels} durationInFrames={DCeiaDoSenhorReels} fps={30} width={1080} height={1920} />
      <Composition id="ceia-do-senhor-motion-16x9" component={PCeiaDoSenhorMotion} durationInFrames={DCeiaDoSenhorMotion} fps={30} width={1920} height={1080} />
      {/* </composicoes-producoes> */}
    </Folder>
  );
};
