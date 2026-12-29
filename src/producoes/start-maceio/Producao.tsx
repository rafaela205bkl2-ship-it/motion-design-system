/**
 * Produção "start-maceio". Gerado por `npm run nova-producao`.
 *
 * - O conteúdo vem de timeline.json (gerado a partir de producoes/start-maceio/roteiro.md).
 *   Depois de editar o roteiro: npm run nova-producao -- --sincronizar start-maceio
 * - Para trocar uma cena do animatic por uma cena própria, crie o componente
 *   (usando a biblioteca em src/motion) e passe em `cenas`, ex.: { "cena-2": MinhaCena }.
 */
import {
  ProducaoGenerica,
  duracaoProducao,
} from "../_runtime/ProducaoGenerica";
import type { TimelineProducao } from "../_runtime/types";
import { Esteira } from "./cenas/Esteira";
import { Explosao } from "./cenas/Explosao";
import { Mao } from "./cenas/Mao";
import { Painel } from "./cenas/Painel";
import timelineJson from "./timeline.json";

const timeline = timelineJson as TimelineProducao;

export const DURACAO = duracaoProducao(timeline);

export const Producao = () => (
  <ProducaoGenerica
    timeline={timeline}
    cenas={{
      "cena-1": Painel,
      "cena-2": Esteira,
      "cena-3": Explosao,
      "cena-4": Mao,
    }}
  />
);
