/**
 * Produção "vigilia-umadsal" — Vigília UMADSAL, vagas esgotadas (Reels 9:16, 59,9 s).
 *
 * - Estrutura e durações: timeline.json (gerado do roteiro em producoes/vigilia-umadsal/).
 *   Os cortes entre cenas caem nas pausas da locução (tempos.ts).
 * - Todas as cenas são próprias (cenas/*), feitas só com a biblioteca src/motion.
 * - Áudio: locução original (sem alteração, só o silêncio inicial aparado),
 *   trilha do Drive bem abaixo da voz e efeitos pontuais (audio.tsx).
 */
import { ProducaoGenerica, duracaoProducao } from "../_runtime/ProducaoGenerica";
import type { TimelineProducao } from "../_runtime/types";
import { Mixagem } from "./audio";
import { CENAS } from "./cenas";
import timelineJson from "./timeline.json";

const timeline = timelineJson as TimelineProducao;

export const DURACAO = duracaoProducao(timeline);

export const Producao = () => (
  <>
    <ProducaoGenerica timeline={timeline} cenas={CENAS} />
    <Mixagem />
  </>
);
