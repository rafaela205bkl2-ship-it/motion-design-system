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
import { C1Deposito, PONTO } from "./cenas/C1Deposito";
import { C2TemJJ } from "./cenas/C2TemJJ";
import { C3Brinde } from "./cenas/C3Brinde";
import { C4Padrao } from "./cenas/C4Padrao";
import { C5Role } from "./cenas/C5Role";
import { C6Zap } from "./cenas/C6Zap";
import { arquivo } from "./cenas/comum";
import timeline from "./timeline.json";

const { fps } = timeline;
const quadros = timeline.cenas.map((c) => Math.round(c.duracao * fps));
/** Quadros de sobreposição de cada transição (o meio cai na batida). */
const SOBREPOE = [8, 10, 10, 10, 8];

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
      <TransitionSeries.Transition
        presentation={radialReveal({
          origin: [PONTO.x / 1080, PONTO.y / 1920],
          softness: 110,
          zoom: 0.25,
          exitDepth: 0,
        })}
        timing={radial}
      />
      <TransitionSeries.Sequence durationInFrames={quadros[1]}>
        <C2TemJJ />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={zoomBlur({ origin: [0.5, 0.56] })}
        timing={mergulho}
      />
      <TransitionSeries.Sequence durationInFrames={quadros[2]}>
        <C3Brinde />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={zoomBlur({ origin: [0.53, 0.52], enterScale: 1.5 })}
        timing={mergulho}
      />
      <TransitionSeries.Sequence durationInFrames={quadros[3]}>
        <C4Padrao />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={zoomBlur({ origin: [0.62, 0.6] })}
        timing={mergulho}
      />
      <TransitionSeries.Sequence durationInFrames={quadros[4]}>
        <C5Role />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={radialReveal({
          origin: [0.5, 0.45],
          softness: 80,
          zoom: 0.1,
          exitDepth: 0,
        })}
        timing={radial}
      />
      <TransitionSeries.Sequence durationInFrames={quadros[5]}>
        <C6Zap />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Audio src={arquivo("audio/trilha.m4a")} />
  </>
);
