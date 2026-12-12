/**
 * Efeitos sonoros da produção: discretos, só acompanhando o texto na tela
 * (digitação, entrada de blocos) e a assinatura final. Sons gerados por
 * scripts/gerar-sfx.py (síntese própria).
 */
import { staticFile } from "remotion";
import type { SoundCue } from "../../../motion";

const c = (
  n: string,
  at: number,
  volume: number,
  duration?: number,
): SoundCue => ({
  src: staticFile(`producoes/_sfx/${n}.wav`),
  at,
  volume,
  duration,
});

export const SFX: SoundCue[] = [
  // dia separado (cartão)
  c("whoosh-curto", 6.15, 0.35),
  c("pop", 6.3, 0.3),
  c("digitacao", 7.1, 0.18, 1.4),
  // lembrar / comunhão
  c("whoosh-curto", 10.25, 0.3),
  c("digitacao", 10.3, 0.2, 0.8),
  c("digitacao", 12.6, 0.18, 1.0),
  // visão futura
  c("digitacao", 28.4, 0.18, 1.0),
  c("whoosh-curto", 30.0, 0.3),
  // promessa
  c("whoosh-curto", 31.85, 0.3),
  c("digitacao", 34.0, 0.18, 2.4),
  c("brilho", 36.4, 0.35),
  // alegria, comunhão, intimidade
  c("whoosh-curto", 37.75, 0.3),
  c("whoosh-curto", 38.5, 0.3),
  c("whoosh-curto", 40.45, 0.3),
  // Cristo, a cabeça
  c("digitacao", 43.15, 0.18, 1.2),
  // sofreu, morreu, vida
  c("whoosh-curto", 54.8, 0.3),
  c("whoosh-curto", 57.2, 0.3),
  c("whoosh-curto", 58.9, 0.3),
  c("brilho", 59.6, 0.35),
  // sacrifício, precioso, reunidos
  c("digitacao", 62.75, 0.18, 1.0),
  c("whoosh-curto", 67.35, 0.3),
  c("digitacao", 69.9, 0.18, 1.4),
  // assinatura
  c("whoosh", 95.1, 0.35),
  c("digitacao", 96.0, 0.2, 1.2),
  c("sino", 97.3, 0.35),
];
