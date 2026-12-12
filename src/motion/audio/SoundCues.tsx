/**
 * SoundCues — trilha de efeitos sonoros a partir de uma lista de deixas.
 *
 * O quê: cada deixa toca um arquivo de áudio em um tempo (segundos), com
 * volume e corte opcionais. Por quê: sincronizar SFX (whoosh, impacto,
 * clique, brilho) aos eventos de motion sem espalhar <Audio> pela cena.
 * Criado para a produção ceia-do-senhor-motion.
 */
import { Audio } from "@remotion/media";
import React from "react";
import { Sequence, useVideoConfig } from "remotion";

export type SoundCue = {
  readonly src: string;
  /** Início, em segundos. */
  readonly at: number;
  /** Volume (0–1). */
  readonly volume?: number;
  /** Duração máxima, em segundos. */
  readonly duration?: number;
  readonly playbackRate?: number;
};

export const SoundCues: React.FC<{
  readonly cues: readonly SoundCue[];
  /** Multiplicador de volume para toda a trilha. */
  readonly gain?: number;
}> = ({ cues, gain = 1 }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cues.map((c, i) => (
        <Sequence
          key={`${c.src}-${c.at}-${i}`}
          from={Math.round(c.at * fps)}
          durationInFrames={
            c.duration ? Math.max(1, Math.round(c.duration * fps)) : undefined
          }
          layout="none"
        >
          <Audio
            src={c.src}
            volume={(c.volume ?? 1) * gain}
            playbackRate={c.playbackRate}
          />
        </Sequence>
      ))}
    </>
  );
};
