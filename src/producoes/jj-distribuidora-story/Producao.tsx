/**
 * Produção "jj-distribuidora-story" — story 9:16, 15,9 s, cortado na música (150 BPM).
 *
 * As durações vêm de timeline.json (gerado do roteiro). As transições são próprias:
 * o runtime genérico não aceita origem por cena nem o zoom radial.
 */
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import React from "react";
import { motionTiming, radialReveal, zoomBlur } from "../../motion";
import { BOCA, C1Deposito } from "./cenas/C1Deposito";
import { C2TemJJ } from "./cenas/C2TemJJ";
import { C3Brinde } from "./cenas/C3Brinde";
import { C4Padrao } from "./cenas/C4Padrao";
import { C5Barril } from "./cenas/C5Barril";
import { C6Zap } from "./cenas/C6Zap";
import { arquivo } from "./cenas/comum";
import { COR } from "./marca";
import { SOL, Tampinha } from "./cenas/Tampinha";
import timeline from "./timeline.json";

const { fps } = timeline;
const quadros = timeline.cenas.map((c) => Math.round(c.duracao * fps));
/** Quadros de sobreposição de cada transição (o meio cai na batida). */
const SOBREPOE = [8, 8, 10, 0, 0];

export const DURACAO =
  quadros.reduce((a, b) => a + b, 0) - SOBREPOE.reduce((a, b) => a + b, 0);

const mergulho = linearTiming({ durationInFrames: 10 });
const radial = motionTiming({ fps, duration: 8 / fps, easing: "wipe" });

export const Producao: React.FC = () => (
  <>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={quadros[0]}>
        <C1Deposito />
      </TransitionSeries.Sequence>
      {/* a cor explode da boca da garrafa */}
      <TransitionSeries.Transition
        presentation={radialReveal({
          origin: [BOCA.x / 1080, BOCA.y / 1920],
          softness: 24,
          ringColor: COR.amarelo,
          ringWidth: 60,
          zoom: 0.2,
          exitDepth: 0,
        })}
        timing={radial}
      />
      <TransitionSeries.Sequence durationInFrames={quadros[1]}>
        <C2TemJJ />
      </TransitionSeries.Sequence>
      {/* o sertão abre por trás da tampinha, que vira o sol */}
      <TransitionSeries.Transition
        presentation={radialReveal({
          origin: [SOL.x / 1080, SOL.y / 1920],
          softness: 10,
          ringColor: COR.espuma,
          ringWidth: 26,
          zoom: 0,
          exitDepth: 0,
        })}
        timing={radial}
      />
      <TransitionSeries.Sequence durationInFrames={quadros[2]}>
        <C3Brinde />
      </TransitionSeries.Sequence>
      {/* mergulho no copo da direita: do quente ao gelado */}
      <TransitionSeries.Transition
        presentation={zoomBlur({ origin: [0.68, 0.68], enterScale: 1.5 })}
        timing={mergulho}
      />
      <TransitionSeries.Sequence durationInFrames={quadros[3]}>
        <C4Padrao />
      </TransitionSeries.Sequence>
      {/* daqui em diante cada cena carrega a anterior dentro dela: sem corte */}
      <TransitionSeries.Sequence durationInFrames={quadros[4]}>
        <C5Barril />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence durationInFrames={quadros[5]}>
        <C6Zap />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Tampinha />
    <Audio src={arquivo("audio/trilha.m4a")} />
  </>
);
