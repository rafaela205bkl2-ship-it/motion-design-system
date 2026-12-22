/**
 * Produção "andrade-imports-fim-de-ano". Gerado por `npm run nova-producao`.
 *
 * - O conteúdo vem de timeline.json (gerado a partir de producoes/andrade-imports-fim-de-ano/roteiro.md).
 *   Depois de editar o roteiro: npm run nova-producao -- --sincronizar andrade-imports-fim-de-ano
 * - Para trocar uma cena do animatic por uma cena própria, crie o componente
 *   (usando a biblioteca em src/motion) e passe em `cenas`, ex.: { "cena-2": MinhaCena }.
 */
import {
  ProducaoGenerica,
  duracaoProducao,
} from "../_runtime/ProducaoGenerica";
import type { TimelineProducao } from "../_runtime/types";
import timelineJson from "./timeline.json";
import { OfertaGiro360 } from "./cenas/OfertaGiro360";

const timeline = timelineJson as TimelineProducao;

export const DURACAO = duracaoProducao(timeline);

export const Producao = () => (
  <ProducaoGenerica timeline={timeline} cenas={{ "cena-1": OfertaGiro360 }} />
);
