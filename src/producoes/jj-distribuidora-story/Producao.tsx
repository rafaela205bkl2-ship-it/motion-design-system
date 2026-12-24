/**
 * Produção "jj-distribuidora-story". Gerado por `npm run nova-producao`.
 *
 * - O conteúdo vem de timeline.json (gerado a partir de producoes/jj-distribuidora-story/roteiro.md).
 *   Depois de editar o roteiro: npm run nova-producao -- --sincronizar jj-distribuidora-story
 * - Para trocar uma cena do animatic por uma cena própria, crie o componente
 *   (usando a biblioteca em src/motion) e passe em `cenas`, ex.: { "cena-2": MinhaCena }.
 */
import {
  ProducaoGenerica,
  duracaoProducao,
} from "../_runtime/ProducaoGenerica";
import type { TimelineProducao } from "../_runtime/types";
import { Gelada } from "./cenas/Gelada";
import { PedeNoZap } from "./cenas/PedeNoZap";
import { SoAqui } from "./cenas/SoAqui";
import { TodoCanto } from "./cenas/TodoCanto";
import timelineJson from "./timeline.json";

const timeline = timelineJson as TimelineProducao;

export const DURACAO = duracaoProducao(timeline);

const cenas = {
  "cena-1": TodoCanto,
  "cena-2": SoAqui,
  "cena-3": Gelada,
  "cena-4": PedeNoZap,
};

export const Producao = () => (
  <ProducaoGenerica timeline={timeline} cenas={cenas} />
);
