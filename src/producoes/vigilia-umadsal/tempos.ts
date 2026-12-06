/**
 * Tempos da locução (fonte: AUDIO-2026-12-06-00-32-58.m4a, transcrita com
 * marcação por palavra). Todos os tempos de cena são escritos no TEMPO DA VOZ
 * (segundos do arquivo original) e convertidos aqui.
 *
 * A locução começa a falar em 0,98 s; cortamos 0,7 s de silêncio inicial
 * (VOZ_OFFSET) para o vídeo abrir já na primeira palavra. Nenhuma pausa interna
 * é cortada.
 */
import { useVideoConfig } from "remotion";
import timeline from "./timeline.json";

export const FPS = 30;
export const VOZ_OFFSET = 0.7;
export const DURACAO_TOTAL = 1797; // 59,9 s

/** Quadro (absoluto) em que cada cena começa, derivado de timeline.json. */
export const INICIO: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let acc = 0;
  for (const c of timeline.cenas) {
    out[c.id] = acc;
    acc += Math.round(c.duracao * FPS);
  }
  return out;
})();

/** Tempo da voz (s do arquivo original) → tempo absoluto do vídeo (s). */
export const vozParaVideo = (t: number) => t - VOZ_OFFSET;

/**
 * Dentro de uma cena: converte tempo da voz em tempo local da cena (s).
 *   const v = useVoz(cena.id); <TextReveal delay={v(14.48)} />
 */
export const useVoz = (cenaId: string) => {
  const { fps } = useVideoConfig();
  const inicio = (INICIO[cenaId] ?? 0) / fps;
  return (t: number) => vozParaVideo(t) - inicio;
};
