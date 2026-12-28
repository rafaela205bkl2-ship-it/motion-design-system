/**
 * Registro das produções no Remotion Studio.
 * Este arquivo é ATUALIZADO AUTOMATICAMENTE por `npm run nova-producao`.
 * Edite à mão apenas se souber o que está fazendo (mantenha os marcadores).
 */
import React from "react";
import { Composition, Folder } from "remotion";
// <importacoes-producoes>
import {
  DURACAO as DNinhoDeLuz,
  Producao as PNinhoDeLuz,
} from "./ninho-de-luz/Producao";
// </importacoes-producoes>
import { SHORTS, Short, duracaoShort } from "./ninho-de-luz/Shorts";

export const Producoes: React.FC = () => {
  return (
    <Folder name="Producoes">
      {/* <composicoes-producoes> */}
      <Composition
        id="ninho-de-luz-16x9"
        component={PNinhoDeLuz}
        durationInFrames={DNinhoDeLuz}
        fps={30}
        width={1920}
        height={1080}
      />
      {/* </composicoes-producoes> */}
      {SHORTS.map((s) => (
        <Composition
          key={s.id}
          id={`ninho-de-luz-${s.id}`}
          component={Short}
          defaultProps={{ id: s.id }}
          durationInFrames={duracaoShort(s)}
          fps={30}
          width={1080}
          height={1920}
        />
      ))}
    </Folder>
  );
};
