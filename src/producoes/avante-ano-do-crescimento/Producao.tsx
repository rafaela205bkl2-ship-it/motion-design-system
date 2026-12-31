/**
 * Produção "avante-ano-do-crescimento". Gerado por `npm run nova-producao`.
 *
 * - O conteúdo vem de timeline.json (gerado a partir de producoes/avante-ano-do-crescimento/roteiro.md).
 *   Depois de editar o roteiro: npm run nova-producao -- --sincronizar avante-ano-do-crescimento
 * - Para trocar uma cena do animatic por uma cena própria, crie o componente
 *   (usando a biblioteca em src/motion) e passe em `cenas`, ex.: { "cena-2": MinhaCena }.
 */
import { AbsoluteFill } from "remotion";
import {
  ProducaoGenerica,
  duracaoProducao,
} from "../_runtime/ProducaoGenerica";
import type { TimelineProducao } from "../_runtime/types";
import { Bencaos, Juntos, Montagem, TelaCheia } from "./cenas/Igreja";
import {
  Arbusto,
  Arvore,
  Broto,
  Cobrir,
  Cuidado,
  Semear,
} from "./cenas/Plantio";
import { temaAvante } from "./tema";
import timelineJson from "./timeline.json";

const timeline = timelineJson as TimelineProducao;

export const DURACAO = duracaoProducao(timeline);

const cenas = {
  "cena-1": Semear,
  "cena-2": TelaCheia,
  "cena-3": Cobrir,
  "cena-4": TelaCheia,
  "cena-5": Broto,
  "cena-6": Juntos,
  "cena-7": Cuidado,
  "cena-8": Bencaos,
  "cena-9": Arbusto,
  "cena-10": Montagem,
  "cena-11": Arvore,
};

/* fundo de papel: nas passagens, as duas cenas ficam translúcidas ao mesmo tempo */
export const Producao = () => (
  <AbsoluteFill style={{ background: temaAvante.palette.background }}>
    <ProducaoGenerica timeline={timeline} cenas={cenas} />
  </AbsoluteFill>
);
