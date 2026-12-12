/**
 * loadLocalFont — carrega uma fonte de public/ (woff2/ttf) antes de renderizar.
 *
 * Por quê: legendas precisam da fonte exata no primeiro quadro; uma fonte
 * local não depende de rede no render. Usa FontFace + delayRender.
 */
import { continueRender, delayRender } from "remotion";

export type LocalFont = {
  readonly family: string;
  /** URL já resolvida (ex.: staticFile("producoes/_fontes/x.woff2")). */
  readonly url: string;
  readonly weight?: string;
  readonly style?: "normal" | "italic";
  /** Ex.: "125%" ou "62.5% 125%" (fonte variável). */
  readonly stretch?: string;
};

const carregadas = new Set<string>();

export const loadLocalFont = (f: LocalFont): void => {
  if (typeof document === "undefined") return;
  const chave = `${f.family}|${f.url}|${f.weight}|${f.style}`;
  if (carregadas.has(chave)) return;
  carregadas.add(chave);
  const handle = delayRender(`Fonte ${f.family}`);
  const face = new FontFace(f.family, `url(${f.url})`, {
    weight: f.weight ?? "400",
    style: f.style ?? "normal",
    stretch: f.stretch ?? "100%",
  });
  face
    .load()
    .then((loaded) => {
      document.fonts.add(loaded);
      continueRender(handle);
    })
    .catch((err) => {
      console.error(`Falha ao carregar ${f.family}`, err);
      continueRender(handle);
    });
};
