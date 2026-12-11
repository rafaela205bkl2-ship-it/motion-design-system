/**
 * Produção "santa-ceia-calice". Gerado por `npm run nova-producao`.
 *
 * - O conteúdo vem de timeline.json (gerado a partir de producoes/santa-ceia-calice/roteiro.md).
 *   Depois de editar o roteiro: npm run nova-producao -- --sincronizar santa-ceia-calice
 * - Para trocar uma cena do animatic por uma cena própria, crie o componente
 *   (usando a biblioteca em src/motion) e passe em `cenas`, ex.: { "cena-2": MinhaCena }.
 */
import {
  ProducaoGenerica,
  duracaoProducao,
} from "../_runtime/ProducaoGenerica";
import type { TimelineProducao } from "../_runtime/types";
import timelineJson from "./timeline.json";
import { Tomada } from "./cenas/Tomada";

const timeline = timelineJson as TimelineProducao;

export const DURACAO = duracaoProducao(timeline);

export const Producao = () => (
  <ProducaoGenerica
    timeline={timeline}
    cenas={{
      "cena-1": Tomada,
      "cena-2": Tomada,
      "cena-3": Tomada,
      "cena-4": Tomada,
      "cena-5": Tomada,
    }}
  />
);
